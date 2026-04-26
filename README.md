# Money Yrr – AI-Powered WhatsApp Expense Tracker

An AI-powered expense tracking system on WhatsApp, enabling 5x faster expense logging and eliminating the need for separate mobile applications.

## Features

- **AI-Powered Classification**: NLP-based classification engine achieving 95%+ accuracy in categorizing transactions using OpenAI GPT.
- **WhatsApp Integration**: Seamless expense logging via WhatsApp using Twilio API.
- **Scalable Backend**: Optimized database queries with Redis caching for improved performance.
- **Expense Reports**: Generate detailed financial reports and insights.
- **MongoDB Storage**: Robust data storage with Mongoose ODM.

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: Next.js, TypeScript, Tailwind CSS
- **Database**: MongoDB with Mongoose
- **AI/NLP**: OpenAI GPT-3.5
- **Caching**: Redis
- **Messaging**: Twilio API for WhatsApp
- **Charts**: Recharts
- **Deployment**: Ready for cloud deployment

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd cashkaka
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd client
   npm install
   cd ..
   ```

4. Set up environment variables in `.env`:
   ```
   TWILIO_ACCOUNT_SID=your_twilio_sid
   TWILIO_AUTH_TOKEN=your_twilio_token
   MONGO_URI=your_mongodb_uri
   OPENAI_API_KEY=your_openai_key
   REDIS_URL=redis://localhost:6379
   PORT=3000
   ```

5. Start Redis (if using local):
   ```bash
   redis-server
   ```

6. Start the backend:
   ```bash
   npm start
   ```

7. Start the frontend (in another terminal):
   ```bash
   cd client
   npm run dev
   ```

## Usage

1. Connect your WhatsApp number to Twilio Sandbox.
2. Send expense messages like "Spent 100 on groceries" or "₹500 for dinner".
3. The AI will classify and save the expense.
4. Access the web dashboard at `http://localhost:3001` to view reports and add manual expenses.

## API Endpoints

- `POST /whatsapp`: Twilio webhook for incoming messages
- `GET /reports/:userId`: Get expense reports with caching
- `POST /expenses`: Add manual expense

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

ISC