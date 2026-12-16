-- Disposable tables for the advanced previews. Run in a fresh session.
CREATE TEMP TABLE shelves(shelf_id INTEGER PRIMARY KEY, label TEXT NOT NULL);
CREATE TEMP TABLE plants(plant_id INTEGER PRIMARY KEY, name TEXT NOT NULL,
  shelf_id INTEGER REFERENCES shelves(shelf_id),
  price_cents INTEGER NOT NULL CHECK(price_cents >= 0));
INSERT INTO shelves VALUES (2,'Bright'), (5,'Shade'), (8,'Sunny'), (10,'North');
INSERT INTO plants VALUES (11,'Fern',5,600), (12,'Cactus',8,900),
  (13,'Daisy',8,600), (14,'Monstera',2,1500), (15,'Fern',NULL,600);

-- Lesson 19 zooms out to a variety across multiple sales.
CREATE TEMP TABLE tags(variety INTEGER, tag TEXT, PRIMARY KEY(variety,tag));
CREATE TEMP TABLE sales(sale_id INTEGER PRIMARY KEY, variety INTEGER, amount INTEGER);
INSERT INTO tags VALUES (1,'sun'), (1,'dry');
INSERT INTO sales VALUES (101,1,5), (102,1,5), (103,1,10);
