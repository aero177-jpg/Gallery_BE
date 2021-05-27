var mysql2 = require("mysql2");
//getAlbumsByUserID(userID)   createAlbum(title, userID)
const database = mysql2.createPool({
  host: "eu-cdbr-west-01.cleardb.com",
  user: "b2634025820b95",
  database: "heroku_15cdb7f59fc730e",
  password: "581bff0c",
});

function getAlbumsByUserID(userID) {
  return database
    .promise()
    .query(
      `
    SELECT * 
        FROM albums
        WHERE userID = ?
    `,
      [userID]
    )
    .then((result) => result[0]);
}

function createRelationPhotosAlbums(photoIdArray, addToAlbumIdArray) {
  let thisArr = photoIdArray.map(
    (key) => `("${key}", "${addToAlbumIdArray[0]}")`
  );
  let fixedArr = thisArr.join();
  return database
    .promise()
    .query(
      `
        INSERT INTO photos_albums
            (photoid, albumid)
        VALUES 
        ${fixedArr}
      `,
      []
    )
    .then(([result]) => result[0]);
}

function createAlbum(title, userID) {
  return database.promise().query(
    `
        INSERT INTO albums
            (albumName, userID)
        VALUES
            (?, ?);
    `,
    [title, userID]
  );
  // .then((result) => {
  //   noNullEmailArray.forEach((epost) =>
  //     createRelationBudgetUser(result[0].insertId, epost)
  //   );
  //   return result[0].insertId;
  // });
}

function deleteBudget(budsjettID) {
  return database.promise().query(
    `
      DELETE FROM budsjett WHERE ID = ?;
    `,
    [budsjettID]
  );
}

function updateBudget(nyTittel, budsjettID) {
  return database
    .promise()
    .query(
      `
      UPDATE budsjett 
      SET
        tittel = ?
      WHERE 
        ID = ?
    `,
      [nyTittel, budsjettID]
    )
    .then(([result]) => result[0]);
}

module.exports = {
  getAlbumsByUserID,
  createAlbum,
  deleteBudget,
  updateBudget,
  createRelationPhotosAlbums,
};
