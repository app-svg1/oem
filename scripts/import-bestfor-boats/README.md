# Import from bestfor.boats

Builds `content/departments.json`, `content/categories.json` and `content/products/*.json` from the bestfor.boats data feed.

- `catalog_taxonomy.py`: the departments and categories, with ranking criteria. Categories marked `None` keep the criteria already in `content/categories.json`.
- `catalog_products.py`: every product, with the feed entries it comes from. The first entry is the main source; later entries add sources. Product lines left out are listed in `EXCLUDED_LINES`, with the reason.
- `photos.json`: each product's photo, with the maker image and page it came from. `_overrides` holds hand picks (an image URL, or `""` for no photo); `_crop` cuts captions off an image (`[left, top, right, bottom]` in source pixels). Photos are saved as WebP in `public/photos/products/`.
- `find_images.py`, `get_images.py`, `contact_sheet.py`: build `photos.json`. The first reads each product's cited pages and lists the image the page declares (JSON-LD product image, `og:image`). The second downloads one per product, skips logos, banners shared by three or more products and images under 280 px, turns a flat light background white (the site multiplies white into its studio grey), trims the empty margin and saves a WebP of at most 1600 px. File names carry a hash of the image, so a changed photo gets a new path. The third makes contact sheets to check them by eye.
- `catalog.py`: reads the feed and the two tables, checks that every guide product and product line is placed or excluded, and writes the files.

```bash
curl -sSL https://bestfor.boats/facts.json -o /tmp/facts.json
python3 -I scripts/import-bestfor-boats/catalog.py /tmp/facts.json content            # report only
python3 -I scripts/import-bestfor-boats/catalog.py /tmp/facts.json content --write    # write the files
npm run check:content
```

Photos (needs network; keep downloads outside the repo, they are untrusted until re-encoded):

```bash
python3 -I scripts/import-bestfor-boats/find_images.py content /tmp/pages /tmp/candidates.json
python3 -I scripts/import-bestfor-boats/get_images.py /tmp/candidates.json /tmp/raw public/photos/products scripts/import-bestfor-boats/photos.json
python3 -I scripts/import-bestfor-boats/contact_sheet.py scripts/import-bestfor-boats/photos.json public /tmp/sheet
```

Then run `catalog.py --write` again so the products pick the photos up. Product photos are logged in `docs/placeholder-photos.md`: they are the makers' images and not cleared for commercial use.

`--write` replaces every product file whose name does not start with `_`. Products only get specs, models and sources from the feed. Scores, verdicts and test dates stay `null` until a product is tested here.
