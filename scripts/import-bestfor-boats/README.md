# Import from bestfor.boats

Builds `content/departments.json`, `content/categories.json` and `content/products/*.json` from the bestfor.boats data feed.

- `catalog_taxonomy.py`: the departments and categories, with ranking criteria. Categories marked `None` keep the criteria already in `content/categories.json`.
- `catalog_products.py`: every product, with the feed entries it comes from. The first entry is the main source; later entries add sources. Product lines left out are listed in `EXCLUDED_LINES`, with the reason.
- `photos.json`: each product's photo, with the maker image and page it came from. `_overrides` holds hand picks (an image URL, or `""` for no photo). Photos are saved as WebP in `public/photos/products/`.
- `catalog.py`: reads the feed and the two tables, checks that every guide product and product line is placed or excluded, and writes the files.

```bash
curl -sSL https://bestfor.boats/facts.json -o /tmp/facts.json
python3 -I scripts/import-bestfor-boats/catalog.py /tmp/facts.json content            # report only
python3 -I scripts/import-bestfor-boats/catalog.py /tmp/facts.json content --write    # write the files
npm run check:content
```

`--write` replaces every product file whose name does not start with `_`. Products only get specs, models and sources from the feed. Scores, verdicts and test dates stay `null` until a product is tested here.
