const nodemailer = require("nodemailer");
require("dotenv").config();

//  Transporter Configuration
// Users must add EMAIL_USER and EMAIL_PASS to their .env file
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Verify connection configuration
transporter.verify(function (error, success) {
    if (error) {
        console.log(" Email Service Error:", error.message);
    } else {
        console.log(" Email Service Ready");
    }
});

// 1. Send e-mail to USER when they create a ticket
async function sendTicketCreated(userEmail, userName, ticketId) {
    try {
        if (!userEmail) return;

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: `[SRMS] Ticket Created: ${ticketId}`,
            html: `
        <h3>Hello ${userName},</h3>
        <p>Your service request has been successfully created.</p>
        <p><strong>Ticket ID:</strong> ${ticketId}</p>
        <p>You will be notified when a technician is assigned.</p>
        <br>
        <p>Regards,<br>SRMS Team</p>
      `,
        };

        await transporter.sendMail(mailOptions);
        console.log(` Ticket Created Email sent to ${userEmail}`);
    } catch (error) {
        console.error("Error sending email:", error);
    }
}

// 2. Send e-mail to TECH when assigned
async function sendTicketAssigned(techEmail, techName, ticketId, issueDescription) {
    try {
        if (!techEmail) return;

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: techEmail,
            subject: `[SRMS] New Task Assigned: ${ticketId}`,
            html: `
        <h3>Hello ${techName},</h3>
        <p>You have been assigned a new service request.</p>
        <p><strong>Ticket ID:</strong> ${ticketId}</p>
        <p><strong>Issue:</strong> ${issueDescription}</p>
        <p>Please check your dashboard for details.</p>
        <br>
        <p>Regards,<br>SRMS Team</p>
      `,
        };

        await transporter.sendMail(mailOptions);
        console.log(` Assignment Email sent to ${techEmail}`);
    } catch (error) {
        console.error("Error sending email:", error);
    }
}

// 3. Send e-mail to USER when status updates (Resolved/Closed)
async function sendStatusUpdate(userEmail, userName, ticketId, newStatus, technicianName) {
    try {
        if (!userEmail) return;

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: `[SRMS] Ticket Update: ${ticketId} is ${newStatus}`,
            html: `
        <h3>Hello ${userName},</h3>
        <p>Your service request <strong>${ticketId}</strong> has been marked as <strong>${newStatus}</strong>.</p>
        ${technicianName ? `<p><strong>Technician:</strong> ${technicianName}</p>` : ""}
        <p>Thank you for using our service.</p>
        <br>
        <p>Regards,<br>SRMS Team</p>
      `,
        };

        await transporter.sendMail(mailOptions);
        console.log(` Status Update Email sent to ${userEmail}`);
    } catch (error) {
        console.error("Error sending email:", error);
    }
}

module.exports = {
    sendTicketCreated,
    sendTicketAssigned,
    sendStatusUpdate,
};
