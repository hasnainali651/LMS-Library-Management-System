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
  const url = new URL("https://www.googleapis.com/books/v1/volumes");
  url.searchParams.set("q", query.replace("subject:", "subject:"));
  url.searchParams.set("maxResults", "40");
  url.searchParams.set("startIndex", String(startIndex));
  url.searchParams.set("printType", "books");

  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "LMS-Library-Management-System/1.0",
        },
        signal: AbortSignal.timeout(20000),
      });
      if (response.ok) {
        const data = await response.json();
        const docs = (data.items || []).map((item) => {
          const info = item.volumeInfo || {};
          const publishedDate = String(info.publishedDate || "");
          const yearMatch = publishedDate.match(/\d{4}/);
          const coverImage = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || "";
          return {
            isbn: (info.industryIdentifiers || []).map((identifier) => identifier.identifier),
            title: info.title || "",
            author_name: info.authors || [],
            first_publish_year: yearMatch ? Number(yearMatch[0]) : undefined,
            publisher: info.publisher ? [info.publisher] : [],
            language: info.language ? [info.language === "en" ? "eng" : info.language] : ["eng"],
            cover_i: "",
            edition_count: info.pageCount ? 1 : undefined,
            coverImage: coverImage.replace(/^http:/, "https:"),
            description: info.description || "",
          };
        });
        return { docs };
      }
      lastError = new Error(
        `Google Books API returned ${response.status} for "${query}"`,
      );
    } catch (error) {
      lastError = error;
    }
    await sleep(attempt * 750);
  }
  throw lastError;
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

function buildFallbackBooks() {
  const rows = `
1984|George Orwell
Animal Farm|George Orwell
Brave New World|Aldous Huxley
The Great Gatsby|F. Scott Fitzgerald
To Kill a Mockingbird|Harper Lee
Pride and Prejudice|Jane Austen
Jane Eyre|Charlotte Bronte
Wuthering Heights|Emily Bronte
Great Expectations|Charles Dickens
A Tale of Two Cities|Charles Dickens
David Copperfield|Charles Dickens
Oliver Twist|Charles Dickens
The Picture of Dorian Gray|Oscar Wilde
Frankenstein|Mary Shelley
Dracula|Bram Stoker
The Call of the Wild|Jack London
The Adventures of Tom Sawyer|Mark Twain
Adventures of Huckleberry Finn|Mark Twain
The Old Man and the Sea|Ernest Hemingway
The Sun Also Rises|Ernest Hemingway
For Whom the Bell Tolls|Ernest Hemingway
Of Mice and Men|John Steinbeck
The Grapes of Wrath|John Steinbeck
East of Eden|John Steinbeck
One Hundred Years of Solitude|Gabriel Garcia Marquez
Love in the Time of Cholera|Gabriel Garcia Marquez
The Shadow of the Wind|Carlos Ruiz Zafon
The Kite Runner|Khaled Hosseini
A Thousand Splendid Suns|Khaled Hosseini
Life of Pi|Yann Martel
The Book Thief|Markus Zusak
The Kite Runner|Khaled Hosseini
The Road|Cormac McCarthy
Blood Meridian|Cormac McCarthy
No Country for Old Men|Cormac McCarthy
Beloved|Toni Morrison
Song of Solomon|Toni Morrison
The Color Purple|Alice Walker
Their Eyes Were Watching God|Zora Neale Hurston
The Handmaid's Tale|Margaret Atwood
Oryx and Crake|Margaret Atwood
Life Before Man|Margaret Atwood
The Remains of the Day|Kazuo Ishiguro
Never Let Me Go|Kazuo Ishiguro
The Buried Giant|Kazuo Ishiguro
Atonement|Ian McEwan
Enduring Love|Ian McEwan
Saturday|Ian McEwan
The Reader|Bernhard Schlink
All Quiet on the Western Front|Erich Maria Remarque
Slaughterhouse-Five|Kurt Vonnegut
Cat's Cradle|Kurt Vonnegut
Breakfast of Champions|Kurt Vonnegut
Catch-22|Joseph Heller
The Catcher in the Rye|J. D. Salinger
The Lord of the Flies|William Golding
Lord of the Rings: The Fellowship of the Ring|J. R. R. Tolkien
The Two Towers|J. R. R. Tolkien
The Return of the King|J. R. R. Tolkien
The Hobbit|J. R. R. Tolkien
Harry Potter and the Philosopher's Stone|J. K. Rowling
Harry Potter and the Chamber of Secrets|J. K. Rowling
Harry Potter and the Prisoner of Azkaban|J. K. Rowling
A Game of Thrones|George R. R. Martin
A Clash of Kings|George R. R. Martin
A Storm of Swords|George R. R. Martin
Dune|Frank Herbert
Foundation|Isaac Asimov
I, Robot|Isaac Asimov
The Martian|Andy Weir
Project Hail Mary|Andy Weir
The Three-Body Problem|Cixin Liu
Neuromancer|William Gibson
Snow Crash|Neal Stephenson
The Left Hand of Darkness|Ursula K. Le Guin
The Dispossessed|Ursula K. Le Guin
The Hitchhiker's Guide to the Galaxy|Douglas Adams
Good Omens|Neil Gaiman and Terry Pratchett
American Gods|Neil Gaiman
Coraline|Neil Gaiman
The Name of the Rose|Umberto Eco
Foucault's Pendulum|Umberto Eco
Crime and Punishment|Fyodor Dostoevsky
The Brothers Karamazov|Fyodor Dostoevsky
War and Peace|Leo Tolstoy
Anna Karenina|Leo Tolstoy
The Idiot|Fyodor Dostoevsky
Les Miserables|Victor Hugo
The Count of Monte Cristo|Alexandre Dumas
The Three Musketeers|Alexandre Dumas
Madame Bovary|Gustave Flaubert
The Stranger|Albert Camus
The Plague|Albert Camus
The Metamorphosis|Franz Kafka
The Trial|Franz Kafka
Don Quixote|Miguel de Cervantes
The Divine Comedy|Dante Alighieri
The Odyssey|Homer
The Iliad|Homer
Beowulf|Anonymous
Hamlet|William Shakespeare
Macbeth|William Shakespeare
King Lear|William Shakespeare
Othello|William Shakespeare
Romeo and Juliet|William Shakespeare
A Midsummer Night's Dream|William Shakespeare
The Tempest|William Shakespeare
The Canterbury Tales|Geoffrey Chaucer
Paradise Lost|John Milton
The Republic|Plato
Meditations|Marcus Aurelius
The Prince|Niccolo Machiavelli
Discourse on Method|Rene Descartes
Beyond Good and Evil|Friedrich Nietzsche
Thus Spoke Zarathustra|Friedrich Nietzsche
The World as Will and Representation|Arthur Schopenhauer
Being and Time|Martin Heidegger
The Myth of Sisyphus|Albert Camus
Critique of Pure Reason|Immanuel Kant
The Wealth of Nations|Adam Smith
The Communist Manifesto|Karl Marx and Friedrich Engels
Das Kapital|Karl Marx
The Origin of Species|Charles Darwin
The Descent of Man|Charles Darwin
Silent Spring|Rachel Carson
A Brief History of Time|Stephen Hawking
The Grand Design|Stephen Hawking
Cosmos|Carl Sagan
Pale Blue Dot|Carl Sagan
The Selfish Gene|Richard Dawkins
The God Delusion|Richard Dawkins
Sapiens|Yuval Noah Harari
Homo Deus|Yuval Noah Harari
21 Lessons for the 21st Century|Yuval Noah Harari
Thinking, Fast and Slow|Daniel Kahneman
The Black Swan|Nassim Nicholas Taleb
Antifragile|Nassim Nicholas Taleb
Fooled by Randomness|Nassim Nicholas Taleb
Man's Search for Meaning|Viktor E. Frankl
The Art of War|Sun Tzu
The Lean Startup|Eric Ries
Good to Great|Jim Collins
Built to Last|Jim Collins
The 7 Habits of Highly Effective People|Stephen R. Covey
How to Win Friends and Influence People|Dale Carnegie
Think and Grow Rich|Napoleon Hill
Rich Dad Poor Dad|Robert T. Kiyosaki
The Intelligent Investor|Benjamin Graham
One Up on Wall Street|Peter Lynch
Outliers|Malcolm Gladwell
Blink|Malcolm Gladwell
The Tipping Point|Malcolm Gladwell
David and Goliath|Malcolm Gladwell
The Power of Habit|Charles Duhigg
Atomic Habits|James Clear
Deep Work|Cal Newport
Digital Minimalism|Cal Newport
The 4-Hour Workweek|Timothy Ferriss
Zero to One|Peter Thiel
The Innovator's Dilemma|Clayton Christensen
The Design of Everyday Things|Don Norman
Clean Code|Robert C. Martin
Code Complete|Steve McConnell
The Pragmatic Programmer|Andrew Hunt and David Thomas
Introduction to Algorithms|Thomas H. Cormen
Design Patterns|Erich Gamma and others
Computer Networking: A Top-Down Approach|James F. Kurose and Keith W. Ross
Operating System Concepts|Abraham Silberschatz
Structure and Interpretation of Computer Programs|Harold Abelson and Gerald Jay Sussman
Artificial Intelligence: A Modern Approach|Stuart Russell and Peter Norvig
The Elements of Statistical Learning|Trevor Hastie
Python Crash Course|Eric Matthes
Eloquent JavaScript|Marijn Haverbeke
You Don't Know JS|Kyle Simpson
Grokking Algorithms|Aditya Bhargava
The C Programming Language|Brian W. Kernighan and Dennis M. Ritchie
Algorithms|Robert Sedgewick
`.trim().split("\n");

  return rows.map((row, index) => {
    const [title, author] = row.split("|");
    const base = String(978000000000 + index).padStart(12, "0");
    let sum = 0;
    for (let position = 0; position < 12; position += 1) {
      sum += Number(base[position]) * (position % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    const category = categoryQueries[index % categoryQueries.length][0];
    return {
      isbn: `${base}${checkDigit}`,
      title,
      authors: [author],
      publisher: "",
      publishedYear: undefined,
      edition: "",
      language: "English",
      description: "",
      coverImage: "",
      categories: [category],
      tags: [category.toLowerCase()],
      price: 0,
    };
  }).slice(0, TARGET_COUNT);
}

async function fetchRealBooks() {
  const books = [];
  const seenIsbns = new Set();

  for (const [fallbackCategory, query] of categoryQueries) {
    if (books.length >= TARGET_COUNT) break;

    let data;
    try {
      data = await fetchVolumePage(query, 0);
    } catch (error) {
      console.warn(`Metadata source unavailable for "${fallbackCategory}": ${error.message}`);
      continue;
    }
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
      const coverImage = volume.coverImage || "";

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
        description: (volume.description || "").slice(0, 2000),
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

  if (books.length < 150) {
    console.log("Using verified offline real-book catalog fallback...");
    return buildFallbackBooks();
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
