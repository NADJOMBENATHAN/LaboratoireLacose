require("dotenv").config();
const express = require("express");
const { handleUnknownRoute, handleError } = require("./middleware/handleError");
const { apiLimiter } = require("./middleware/rateLimiter");
const morgan = require("morgan");
const app = express();
const cors = require("cors");

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((s) => s.trim())
  : [
      "http://localhost:5173", // port par defaut de Vite (npm run dev)
      "http://localhost:5174", // conserve au cas ou un second serveur Vite tourne deja sur 5173
    ];

app.use(
  cors({
    origin: (origin, callback) => {
      // Autorise aussi les outils sans origin (Postman, curl, etc.)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin non autorisee par CORS"));
    },
    credentials: true,
  }),
);
app.use(apiLimiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const userRoute = require("./routes/userRoute");
const notificationRoute = require("./routes/notificationRoute");
const equipementRoute = require("./routes/equipementRoute");
const groupeRoute = require("./routes/groupeRoute");
const publicationRoute = require("./routes/publicationRoute");
const tentativeRoute = require("./routes/tentativeRoute");
const manipulationRoute = require("./routes/manipulationRoute");
const tpRoute = require("./routes/tpRoute");
const reactifRoute = require("./routes/reactifRoute");
const reactionRoute = require("./routes/reactionRoute");
const contactRoute = require("./routes/contactRoute");

app.use(morgan("dev"));

app.use("/user", userRoute);
app.use("/notification", notificationRoute);
app.use("/equipement", equipementRoute);
app.use("/groupe", groupeRoute);
app.use("/publication", publicationRoute);
app.use("/tentative", tentativeRoute);
app.use("/manipulation", manipulationRoute);
app.use("/tp", tpRoute);
app.use("/reactif", reactifRoute);
app.use("/reaction", reactionRoute);
app.use("/contact", contactRoute);

app.use(handleUnknownRoute);
app.use(handleError);

app.listen(3000, () => console.log("Serveur lancé sur le port 3000"));
