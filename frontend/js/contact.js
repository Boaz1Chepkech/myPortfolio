const contactForm = document.getElementById("contactForm");
const contactStatus = document.getElementById("contactStatus");
const messageInput = document.getElementById("message");
const messageCount = document.getElementById("messageCount");

if (messageInput && messageCount) {
    const updateCount = function() {
        messageCount.textContent = String(messageInput.value.length);
    };
    messageInput.addEventListener("input", updateCount);
    updateCount();
}

contactForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!contactForm.reportValidity()) {
        return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const formData = new FormData(contactForm);
    const message = Object.fromEntries(formData.entries());

    submitButton.disabled = true;
    contactStatus.textContent = "Sending your message…";
    contactStatus.dataset.state = "pending";

    try {
        const response = await fetch(contactForm.action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(message)
        });
        const result = await response.json();

        if (!response.ok) {
            contactStatus.textContent = result.error || "Your message could not be sent.";
            contactStatus.dataset.state = "error";
            return;
        }

        contactForm.reset();
        contactStatus.textContent = result.message;
        contactStatus.dataset.state = "success";
    } catch (error) {
        contactStatus.textContent = "Unable to send your message right now. Please try again later.";
        contactStatus.dataset.state = "error";
    } finally {
        submitButton.disabled = false;
    }
});
