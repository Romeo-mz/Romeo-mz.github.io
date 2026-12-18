# LinkedIn/Open Graph images

The post layout uses each post's `image` front-matter value for its social preview.
For new posts, use a path under `/assets/og/`; the generator creates a 1200x627 PNG
with the post title and, when provided, its measured headline statistic and key chart.
Do not add an `og_stat` unless the value is supported by results published with the post.

Install the pinned dependencies and generate missing images:

```sh
python -m pip install -r tools/og/requirements.txt
python tools/og/generate.py
```

Use `python tools/og/generate.py --force` to regenerate every post image after changing
its title, statistic, or chart. `og_chart` may point to a repository-relative chart such
as `/images/my-study/key-chart.png`; the generator places it beside the title.
