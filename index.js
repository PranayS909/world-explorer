import express from "express";
import axios from "axios";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;
const BASE_URL = "https://restcountries.com/v3.1";

app.set("view engine", "ejs");
app.set("views", join(__dirname, "views"));
app.use(express.static(join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

// Home route
app.get("/", (req, res) => {
  res.render("index", { countries: null, error: null, query: "" });
});

// Search route
app.get("/search", async (req, res) => {
  const query = req.query.q?.trim();

  if (!query) {
    return res.render("index", {
      countries: null,
      error: "Please enter a country name.",
      query: "",
    });
  }

  try {
    const response = await axios.get(`${BASE_URL}/name/${encodeURIComponent(query)}?fullText=true`, {
      params: { fields: "name,capital,population,region,flags,subregion,languages,area" },
    });

    const countries = response.data.map((c) => ({
      name: c.name.common,
      officialName: c.name.official,
      capital: c.capital?.[0] || "N/A",
      population: c.population,
      region: c.region || "N/A",
      subregion: c.subregion || "N/A",
      flag: c.flags?.svg || c.flags?.png || "",
      flagAlt: c.flags?.alt || `Flag of ${c.name.common}`,
      languages: c.languages ? Object.values(c.languages).join(", ") : "N/A",
      area: c.area,
    }));

    res.render("index", { countries, error: null, query });
  } catch (err) {
    let errorMsg = "Something went wrong. Please try again.";
    if (err.response?.status === 404) {
      errorMsg = `No country found matching "${query}". Try a different name.`;
    }
    res.render("index", { countries: null, error: errorMsg, query });
  }
});

// Country detail route
app.get("/country/:name", async (req, res) => {
  const name = req.params.name;
  try {
    const response = await axios.get(`${BASE_URL}/name/${encodeURIComponent(name)}`, {
      params: { fullText: true },
    });
    const c = response.data[0];
    const country = {
      name: c.name.common,
      officialName: c.name.official,
      capital: c.capital?.[0] || "N/A",
      population: c.population,
      region: c.region || "N/A",
      subregion: c.subregion || "N/A",
      flag: c.flags?.svg || c.flags?.png || "",
      flagAlt: c.flags?.alt || `Flag of ${c.name.common}`,
      languages: c.languages ? Object.values(c.languages).join(", ") : "N/A",
      area: c.area,
      currencies: c.currencies
        ? Object.values(c.currencies)
            .map((cur) => `${cur.name} (${cur.symbol})`)
            .join(", ")
        : "N/A",
      timezones: c.timezones?.join(", ") || "N/A",
      continents: c.continents?.join(", ") || "N/A",
      independent: c.independent,
      unMember: c.unMember,
    };
    res.render("detail", { country });
  } catch (err) {
    res.redirect("/");
  }
});

app.listen(PORT, () => {
  console.log(`🌍 World Explorer running at http://localhost:${PORT}`);
});
