const contactForm = document.getElementById("contactForm");
const contactStatus = document.getElementById("contactStatus");
const messageInput = document.getElementById("message");
const messageCount = document.getElementById("messageCount");
const contactEmail = contactForm.dataset.recipientEmail || "boazchepkoech@gmail.com";

function showDeliveryError(message) {
    contactStatus.replaceChildren(document.createTextNode(`${message} You can `));

    const emailLink = document.createElement("a");
    emailLink.href = `mailto:${contactEmail}`;
    emailLink.textContent = `email ${contactEmail} directly`;
    contactStatus.append(emailLink, document.createTextNode("."));
    contactStatus.dataset.state = "error";
}

function validateContactForm() {
    const invalidField = contactForm.querySelector(":invalid");
    if (!invalidField) {
        return true;
    }

    let errorMessage = "Please check the highlighted field and try again.";
    if (invalidField.name === "email" && invalidField.validity.typeMismatch) {
        errorMessage = "That email address looks incorrect. Enter a valid address, such as name@example.com.";
    } else if (invalidField.validity.valueMissing) {
        errorMessage = "Please complete the required fields before sending your message.";
    } else if (invalidField.validity.tooShort) {
        errorMessage = `Please enter at least ${invalidField.minLength} characters in the ${invalidField.name} field.`;
    }

    contactStatus.textContent = errorMessage;
    contactStatus.dataset.state = "error";
    invalidField.focus();
    return false;
}

if (messageInput && messageCount) {
    const updateCount = function() {
        messageCount.textContent = String(messageInput.value.length);
    };
    messageInput.addEventListener("input", updateCount);
    updateCount();
}

contactForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!validateContactForm()) {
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
            if (response.status === 429) {
                contactStatus.textContent = "Too many messages were sent recently. Please wait a few minutes before trying again.";
                contactStatus.dataset.state = "error";
            } else if (response.status === 400) {
                contactStatus.textContent = "Some of your details are missing or incorrect. Check the name, email, subject, and message, then try again.";
                contactStatus.dataset.state = "error";
            } else if (response.status >= 500) {
                showDeliveryError(result.error || "The website's email service couldn't send your message.");
            } else {
                contactStatus.textContent = result.error || "Your message could not be sent.";
                contactStatus.dataset.state = "error";
            }
            return;
        }

        contactForm.reset();
        contactStatus.textContent = result.message;
        contactStatus.dataset.state = "success";
    } catch {
        const message = navigator.onLine === false
            ? "You appear to be offline, so your message was not sent. Check your internet connection and try again."
            : "We couldn't reach the email service. Your connection may be weak or interrupted, so your message was not sent.";
        showDeliveryError(message);
    } finally {
        submitButton.disabled = false;
    }
});
