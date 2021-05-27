const express = require("express");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const { authenticate } = require("./middleware");

const {
  getPhotosByUserID,
  addPhotos,
  deletePhotos,
  updatePhotos,
} = require("./services/database-photos");

const {
  createRelationPhotosAlbums,
  getAlbumsByUserID,
  createAlbum,
  deleteBudget,
  updateBudget,
} = require("./services/database-albums");

const port = process.env.PORT || "3000";
const secret = "somethingverysecret1234";

const app = express();

app.use(bodyParser.json());
app.use(cors());

//----------------------------photo stuff

app.post("/addphotos", async (req, res) => {
  const { userID, photoIdArray } = req.body;

  const addphotos = await addPhotos(userID, photoIdArray);
  res.send(addphotos);
});

app.get("/getphotos/:userID", async (req, res) => {
  const { userID } = req.params;
  const photoIdArray = await getPhotosByUserID(userID);
  res.send(photoIdArray);
});
app.delete("/removephotos", async (req, res) => {
  const { photoIdArray } = req.body;
  const removedPhotos = await deletePhotos(photoIdArray);
  res.send({ removedPhotos });
});

app.listen(port, () => {
  console.log(`budget API listening on ${port}`);
});
//----------------------------------album

app.get("/getalbums/:userID", async (req, res) => {
  const { userID } = req.params;
  const albumIDArray = await getAlbumsByUserID(userID);
  res.send(albumIDArray);
});

app.post("/albums", async (req, res) => {
  const { title, userID } = req.body;
  const newAlbum = await createAlbum(title, userID);
  res.send({ newAlbum });
});

app.post("/addtoalbums", async (req, res) => {
  const { photoIdArray, addToAlbumIdArray } = req.body;
  const newPhotoIdArray = await createRelationPhotosAlbums(
    photoIdArray,
    addToAlbumIdArray
  );
  res.send({ newPhotoIdArray });
});

//-----------------------------------

app.get("/bruker", async (req, res, next) => {
  try {
    const brukere = await getUsers();
    res.send(brukere);
  } catch (err) {
    next(err);
  }
});

app.post("/registrer", async (req, res) => {
  const { navn, epost, passord } = req.body;

  try {
    const passordHash = await bcrypt.hash(passord, 10);

    const bruker = await createUser(navn, epost, passordHash);

    const token = jwt.sign(
      {
        ID: bruker.ID,
        navn: bruker.navn,
        epost: bruker.epost,
      },
      Buffer.from(secret, "base64")
    );

    res.send({
      token: token,
    });
  } catch (error) {
    res.send(error.message);
  }
});

// Session
app.post("/session", async (req, res) => {
  const { epost, passord } = req.body;

  try {
    const bruker = await getUserByEpost(epost);
    if (!bruker) {
      return res.status(401).send({ error: "ukjent bruker" });
    }

    const isCorrectPassword = await bcrypt.compare(passord, bruker.passord);

    if (!isCorrectPassword) {
      return res.status(401).send({ error: "feil passord" });
    }

    const token = jwt.sign(
      {
        ID: bruker.ID,
        epost: bruker.epost,
        navn: bruker.navn,
      },
      Buffer.from(secret, "base64")
    );

    res.send({
      token: token,
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

app.get("/session", authenticate, (req, res) => {
  const { epost } = req.body;

  res.send({
    message: `Du er innlogget som ${epost}.`,
  });
});

// budsjett
app.get("/budsjett/:epost", async (req, res) => {
  const { epost } = req.params;
  const budsjetter = await getBudgetsByEmail(epost);
  res.send(budsjetter);
});

app.post("/budsjett", async (req, res) => {
  const { tittel, epostOwner, noNullEmailArray } = req.body;
  const newBudget = await createBudget(tittel, epostOwner, noNullEmailArray);
  res.send({ newBudget });
});

app.delete("/budsjett/:budsjettID", async (req, res) => {
  const { budsjettID } = req.params;
  await deleteBudget(budsjettID);
  res.send({ budsjettID });
});

app.put("/budsjett/:ID", async (req, res) => {
  const { tittel, ID } = req.body;
  // const {budsjettID} = req.params;
  const nyttBudsjett = await updateBudget(tittel, ID);
  res.send({ nyttBudsjett });
});

//budsjettpost
app.post("/budsjettpost", async (req, res) => {
  const { tittel, sum, fast, kategoriID } = req.body;
  const nyBudsjettpost = await lagNyBudsjettpost(tittel, sum, fast, kategoriID);
  res.send(nyBudsjettpost);
});

app.delete("/budsjettpost/:budsjettpostID", async (req, res) => {
  const { budsjettpostID } = req.params;
  await slettBudsjettpost(budsjettpostID);
  res.send(budsjettpostID);
});

app.put("/budsjettpost/:budsjettpostID", async (req, res) => {
  const { tittel, sum, fast, budsjettpostID } = req.body;
  const endretBudsjettpost = await endreBudsjettpost(
    tittel,
    sum,
    fast,
    budsjettpostID
  );
  res.send(endretBudsjettpost);
});

app.get("/budsjettpost/:kategoriID", async (req, res) => {
  const { kategoriID } = req.params;
  const budsjettposterByKat = await getBudsjettposter(kategoriID);
  res.send(budsjettposterByKat);
});

// kategori
app.post("/kategori", async (req, res) => {
  const { tittel, budsjettID } = req.body;
  const nyKategori = await lagNyKategori(tittel, budsjettID);
  res.send(nyKategori);
});

app.get("/kategori/:budsjettID", async (req, res) => {
  const { budsjettID } = req.params;
  const kats = await getKatsByBudsjettID(budsjettID);
  res.send(kats);
});

app.put("/kategori/:kategoriID", async (req, res) => {
  const { tittel, kategoriID } = req.body;
  const kategori = await endreKategori(tittel, kategoriID);
  res.send({ kategori });
});
app.put("/budsjett/:ID", async (req, res) => {
  const { tittel, ID } = req.body;
  // const {budsjettID} = req.params;
  const nyttBudsjett = await updateBudget(tittel, ID);
  res.send({ nyttBudsjett });
});

app.delete("/kategori/:kategoriID", async (req, res) => {
  const { kategoriID } = req.params;
  const kategori = await slettKategori(kategoriID);
  res.send({ kategori });
  await slettKategori(kategoriID);
  res.send(kategoriID);
});
