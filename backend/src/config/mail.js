const nodemailer = require('nodemailer');

const port = parseInt(process.env.MAIL_PORT, 10) || 587;
const secure = port === 465;

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port,
  secure,
  requireTLS: !secure,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  tls: {
    minVersion: 'TLSv1.2',
  },
});

module.exports = transporter;
