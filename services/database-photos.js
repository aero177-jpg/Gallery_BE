var mysql2 = require("mysql2");

const database = mysql2.createPool({
  host: "eu-cdbr-west-01.cleardb.com",
  user: "b2634025820b95",
  database: "heroku_15cdb7f59fc730e",
  password: "581bff0c",
});

function getPhotosByUserID(userID) {
  return database
    .promise()
    .query(
      `
      SELECT * 
          FROM photos
          WHERE userID = ?
      `,
      [userID]
    )
    .then((result) => result[0]);
}

function createRelationBudgetUser(budsjettID, epost) {
  return database.promise().query(
    `
          INSERT INTO budsjett_bruker
              (epost, budsjettID)
          VALUES 
              (?, ?)
        `,
    [epost, budsjettID]
  );
}

function addPhotos(userID, photoIdArray) {
  // console.log(userID);
  // console.log(photoIdArray);

  let thisArr = photoIdArray.map(
    (key) => `("${key.id}", ${userID}, "${key.ratio}")`
  );
  let fixedArr = thisArr.join();
  console.log(fixedArr);
  return database
    .promise()
    .query(
      `
                INSERT INTO photos
                    (photoID, userID, ratio)
                VALUES
                ${fixedArr}
                    ;
            `,
      []
    )
    .then(([result]) => result[0]);
}

function deletePhotos(photoIdArray) {
  let thisArr = photoIdArray.map((key) => `"${key}"`);
  let fixedArr = thisArr.join();
  console.log(fixedArr);
  return database.promise().query(
    `
        DELETE FROM photos WHERE photoID in  (${fixedArr});
      `,
    []
  );
}

function updatePhotos(nyTittel, budsjettID) {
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
  getPhotosByUserID,
  addPhotos,
  deletePhotos,
  updatePhotos,
};
