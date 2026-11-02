const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const mongoose = require("mongoose");
const { Book, Copy } = require("../src/models");

const TARGET_COUNT = 180;
const COPIES_PER_BOOK = 3;

const categoryQueries = [
  ["Fiction", "subject:fiction"],
  ["Literature", "subject:literature"],
  ["Science", "subject:science"],
  ["Technology", "subject:technology"],
  ["Mathematics", "subject:mathematics"],
  ["History", "subject:history"],
  ["Biography", "subject:biography"],
  ["Philosophy", "subject:philosophy"],
  ["Psychology", "subject:psychology"],
  ["Business", "subject:business"],
  ["Arts", "subject:art"],
  ["Medicine", "subject:medicine"],
  ["Law", "subject:law"],
  ["Religion", "subject:religion"],
  ["Children", "subject:children"],
  ["Cooking", "subject:cooking"],
  ["Travel", "subject:travel"],
  ["Comics", "subject:comics"],
  ["Reference", "subject:reference"],
  ["Non-Fiction", "subject:nonfiction"],
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchVolumePage(query, startIndex) {
  const url = new URL("https://openlibrary.org/search.json");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "100");
  url.searchParams.set("page", String(startIndex + 1));
  url.searchParams.set(
    "fields",
    "key,title,author_name,first_publish_year,publisher,isbn,language,cover_i,edition_count",
  );

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(
      `Open Library API returned ${response.status} for "${query}"`,
    );
  }
  return response.json();
}

function getIsbn(volume) {
  const identifiers = volume.isbn || [];
  const isbn13 = identifiers.find((item) =>
    /^\d{13}$/.test(String(item).replace(/[- ]/g, "")),
  );
  if (isbn13) return String(isbn13).replace(/[- ]/g, "").toUpperCase();
  const isbn10 = identifiers.find((item) =>
    /^\d{9}[\dXx]$/i.test(String(item).replace(/[- ]/g, "")),
  );
  return isbn10 ? String(isbn10).replace(/[- ]/g, "").toUpperCase() : "";
}

async function fetchRealBooks() {
  const books = [];
  const seenIsbns = new Set();

  for (const [fallbackCategory, query] of categoryQueries) {
    if (books.length >= TARGET_COUNT) break;

    const data = await fetchVolumePage(query, 0);
    const volumes = data.docs || [];

    for (const volume of volumes) {
      const isbn = getIsbn(volume);
      if (!isbn || seenIsbns.has(isbn)) continue;

      const publishedYear =
        Number.isInteger(volume.first_publish_year) &&
        volume.first_publish_year >= 1000 &&
        volume.first_publish_year <= 2100
          ? volume.first_publish_year
          : undefined;
      const coverImage = volume.cover_i
        ? `https://covers.openlibrary.org/b/id/${volume.cover_i}-L.jpg`
        : "";

      books.push({
        isbn,
        title: (volume.title || "").trim(),
        authors: volume.author_name?.length
          ? volume.author_name.slice(0, 8)
          : ["Unknown"],
        publisher: volume.publisher?.length
          ? String(volume.publisher[0]).trim()
          : "",
        publishedYear,
        edition: volume.edition_count ? `${volume.edition_count} editions` : "",
        language: volume.language?.includes("eng") ? "English" : "English",
        description: "",
        coverImage,
        categories: [fallbackCategory],
        tags: [fallbackCategory.toLowerCase()],
        price: 0,
      });
      seenIsbns.add(isbn);

      if (books.length >= TARGET_COUNT) break;
    }
    await sleep(150);
  }

  return books;
}

async function ensureCopies(book, addedBy) {
  const existingCopies = await Copy.countDocuments({ book: book._id });
  if (existingCopies >= COPIES_PER_BOOK) return 0;

  const copies = [];
  const nextCopyNumber = existingCopies + 1;
  for (
    let copyNumber = nextCopyNumber;
    copyNumber <= COPIES_PER_BOOK;
    copyNumber += 1
  ) {
    const paddedNumber = String(copyNumber).padStart(3, "0");
    const barcode = `BC-${book.isbn}-${paddedNumber}`;
    copies.push({
      book: book._id,
      copyNumber: `${book.isbn}-${paddedNumber}`,
      barcode,
      condition: "good",
      status: "available",
      shelfLocation: `R-${String.fromCharCode(65 + ((copyNumber - 1) % 6))}-${Math.ceil(book.isbn.length / 10)}`,
      purchasePrice: book.price || 0,
      addedBy,
    });
  }

  await Copy.insertMany(copies, { ordered: false });
  return copies.length;
}

async function main() {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms_db";
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log("Fetching real book metadata from Open Library...");
  const books = await fetchRealBooks();

  if (books.length < 150) {
    throw new Error(
      `Only found ${books.length} valid books; expected at least 150.`,
    );
  }

  const admin = await mongoose.model("User").findOne({ role: "admin" }).lean();
  const importedBy = admin ? admin._id : undefined;

  let created = 0;
  let updated = 0;
  let copiesCreated = 0;

  for (const data of books) {
    const result = await Book.updateOne(
      { isbn: data.isbn },
      {
        $set: data,
        $setOnInsert: {
          totalCopies: COPIES_PER_BOOK,
          availableCopies: COPIES_PER_BOOK,
          isActive: true,
          addedBy: importedBy,
        },
      },
      { upsert: true, runValidators: true },
    );

    if (result.upsertedCount) created += 1;
    else updated += 1;

    const book = await Book.findOne({ isbn: data.isbn });
    if (book) {
      if (book.totalCopies === 0) {
        await Book.updateOne(
          { _id: book._id },
          {
            $set: {
              totalCopies: COPIES_PER_BOOK,
              availableCopies: COPIES_PER_BOOK,
            },
          },
        );
      }
      copiesCreated += await ensureCopies(book, importedBy);
    }
  }

  const finalCount = await Book.countDocuments({});
  console.log(`Real books imported: ${books.length}`);
  console.log(
    `Created: ${created}; updated: ${updated}; new physical copies: ${copiesCreated}`,
  );
  console.log(`Total books in database: ${finalCount}`);

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(`Real-book seed failed: ${error.message}`);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
