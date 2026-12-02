import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import ticketRoutes from "./routes/tickets";
import categoryRoutes from "./routes/category";
import usersRoutes from "./routes/users";
import prioritiesRoutes from "./routes/priorities";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/priorities", prioritiesRoutes);
//app.use("/api/tickets", ticketRoutes);

app.get("/", (req, res) => res.send("API running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));