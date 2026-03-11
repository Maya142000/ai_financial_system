import nodemailer from "nodemailer";

export const sendSecurityAlert = async (query, user) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.ADMIN_EMAIL,
            pass: process.env.ADMIN_PASS,
        },
    });

    await transporter.sendMail({
        from: process.env.ADMIN_EMAIL,
        to: process.env.RECEIEVR_ADMIN_EMAIL,
        subject: "AI Security Alert",
        text: `Dangerous query attempt detected. User: ${user} Query: ${query} Time: ${new Date()}`,
    });
};
