import dotenv from 'dotenv';
dotenv.config({ quiet: true });

export const DevServer = {
  url: process.env.MONGO_URI,
};