import express, { Application, Request, Response } from "express";
import "dotenv/config";
import cors from "cors";
import { fileURLToPath } from "url";
import path from "path";
import ExpressFileUpoad from "express-fileupload";
import { limiter } from "./config/rateLimitter.js";
import { checkDateHourDifference } from "./utils/helper.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const PORT = process.env.PORT || 7000;

// Give local directory path
export const __dirname = path.dirname(fileURLToPath(import.meta.url));

// for setup server
const app: Application = express();

// for setup express.json() and express.urlencoded()
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));
app.use(limiter);
app.use(
  ExpressFileUpoad({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);
// * Set View engine
app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "./views"));

// Routes
import userRoute from "./routes/user.route.js";
import postRoute from "./routes/post.route.js";
import commentRoute from "./routes/comment.route.js";

// * API Routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/posts", postRoute);
app.use("/api/v1", commentRoute);

// Health check
app.get("/", async (req: Request, res: Response) => {
  const hoursDiff = checkDateHourDifference("2024-07-15T07:36:28.019Z");
  return res.json({ message: "Server is running", hoursDiff });
});

// Error handling - must be last
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on PORT ${PORT}`);
});
