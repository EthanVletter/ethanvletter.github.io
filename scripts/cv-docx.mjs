// The Word version of the CV, built by scripts/cv.mjs (npm run cv) from the same content as the PDF, laid out to match
// it: navy header, mono section headings with a rule, bullets in pink, skills in two columns with logos.
// Word can't load the site's fonts, so it uses Calibri for text and Consolas for the mono parts.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, ImageRun, LevelFormat, Packer, Paragraph, ShadingType,
  Tab, TabStopType, Table, TableCell, TableLayoutType, TableRow, TextRun, VerticalAlignTable, WidthType,
} from "docx";

const C = { navy: "202233", white: "FFFFFF", pink: "FF5FA2", pinkInk: "D1246B", link: "82AAFF", head: "3B5BC0", text: "292D3E", muted: "4E5579", rule: "CDD0E3" };
const SANS = "Calibri";
const MONO = "Consolas";
const mm = (n) => Math.round(n * 56.7); // twips
const PAGE_W = 11906; // A4
const SIDE = mm(16);
const BODY_W = PAGE_W - 2 * SIDE;

// html entities used in the shared content -> plain text
const plain = (s) => s.replace(/&middot;/g, "\u00b7").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&euml;/g, "\u00eb");

const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };

// each logo as a PNG, drawn by the browser from public/skills/<icon>.svg
function renderIcons(browser, names) {
  const dir = mkdtempSync(join(tmpdir(), "cv-icons-"));
  const out = {};
  try {
    for (const name of names) {
      const page = join(dir, `${name}.html`);
      const svg = pathToFileURL(resolve(`public/skills/${name}.svg`)).href;
      writeFileSync(page, `<html><body style="margin:0;background:transparent"><img src="${svg}" style="width:96px;height:96px;display:block;object-fit:contain"></body></html>`);
      const png = join(dir, `${name}.png`);
      execFileSync(
        browser,
        ["--headless=new", "--disable-gpu", `--user-data-dir=${join(dir, "profile")}`, "--allow-file-access-from-files", "--hide-scrollbars", "--default-background-color=00000000", "--window-size=96,96", `--screenshot=${png}`, pathToFileURL(page).href],
        { stdio: "ignore", timeout: 60_000 },
      );
      out[name] = readFileSync(png);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return out;
}

export async function writeDocx(file, cv, browser) {
  const { name, role, location, contact, summary, jobs, education, projects, daily, past, interests } = cv;
  const icons = renderIcons(browser, [...new Set(daily.flatMap((g) => g.items.map((s) => s.icon)).filter((i) => i && !i.startsWith("glyph:")))]);

  const run = (text, o = {}) => new TextRun({ text: plain(text), font: o.mono ? MONO : SANS, size: o.size ?? 21, color: o.color ?? C.text, bold: o.bold, allCaps: o.caps, characterSpacing: o.spacing });

  // ---------- header: a navy band across the full page width ----------
  const header = new Table({
    width: { size: PAGE_W, type: WidthType.DXA },
    columnWidths: [7000, PAGE_W - 7000],
    indent: { size: -SIDE, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    borders: noBorders,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 7000, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: "auto", fill: C.navy },
            margins: { left: SIDE, top: mm(8), bottom: mm(6.5) },
            verticalAlign: VerticalAlignTable.BOTTOM,
            children: [
              new Paragraph({ children: [run(name, { mono: true, size: 44, bold: true, color: C.white })] }),
              new Paragraph({ spacing: { before: 100 }, children: [run(`${role} \u00b7 ${location}`, { mono: true, size: 15, color: C.pink, caps: true, spacing: 20 })] }),
            ],
          }),
          new TableCell({
            width: { size: PAGE_W - 7000, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: "auto", fill: C.navy },
            margins: { right: SIDE, top: mm(8), bottom: mm(6.5) },
            verticalAlign: VerticalAlignTable.BOTTOM,
            children: contact.map(
              (c) =>
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { after: 30 },
                  children: [new ExternalHyperlink({ link: c.href, children: [run(c.v, { mono: true, size: 15, color: C.link })] })],
                }),
            ),
          }),
        ],
      }),
    ],
  });

  // ---------- body pieces ----------
  // a heading: blue mono caps, then a light rule to the right edge
  const heading = (text, first = false) =>
    new Paragraph({
      keepNext: true,
      spacing: { before: first ? mm(6) : mm(4.8), after: mm(1.8) },
      tabStops: [{ type: TabStopType.RIGHT, position: BODY_W, leader: "underscore" }],
      children: [
        run(text, { mono: true, size: 15, bold: true, color: C.head, caps: true, spacing: 30 }),
        new TextRun({ text: " ", font: MONO, size: 15 }),
        new TextRun({ children: [new Tab()], font: MONO, size: 8, color: C.rule }),
      ],
    });
  const para = (text, after = 0) => new Paragraph({ spacing: { after, line: 264 }, children: [run(text)] });
  const itemHead = (title, when) =>
    new Paragraph({
      keepNext: true,
      spacing: { before: mm(2) },
      tabStops: [{ type: TabStopType.RIGHT, position: BODY_W }],
      children: [run(title, { bold: true, size: 22 }), new TextRun({ children: [new Tab()] }), run(when, { mono: true, size: 15, color: C.muted })],
    });
  const itemSub = (text) => new Paragraph({ keepNext: true, children: [run(text, { size: 20, color: C.muted })] });
  const bullet = (text) => new Paragraph({ numbering: { reference: "dots", level: 0 }, spacing: { before: 20, line: 259 }, children: [run(text)] });
  const item = (x, sub) => [itemHead(x.title, x.when), itemSub(sub), ...(x.points ?? []).map(bullet)];
  const label = (text) =>
    new Paragraph({ keepNext: true, spacing: { before: mm(1.6), after: mm(0.8) }, children: [run(text, { mono: true, size: 13, color: C.muted, caps: true, spacing: 28 })] });

  // skills: two columns, "Group: a, b, c", logos before day-to-day names
  const skillCell = (g, withIcons) =>
    new Paragraph({
      spacing: { after: 50 },
      children: [
        run(`${g.group}: `, { bold: true, size: 20 }),
        ...g.items.flatMap((s, i) => {
          const parts = [];
          if (i) parts.push(run(", ", { size: 20, color: C.muted }));
          const nm = withIcons ? s.name : s;
          if (withIcons && icons[s.icon]) parts.push(new ImageRun({ type: "png", data: icons[s.icon], transformation: { width: 11, height: 11 } }), run("\u00a0", { size: 20 }));
          parts.push(run(nm, { size: 20, color: C.muted }));
          return parts;
        }),
      ],
    });
  const twoCols = (groups, withIcons) => {
    const half = Math.floor((BODY_W - mm(6)) / 2);
    const rows = [];
    for (let i = 0; i < groups.length; i += 2) {
      rows.push(
        new TableRow({
          children: [groups[i], groups[i + 1]].map(
            (g, j) =>
              new TableCell({
                width: { size: j ? BODY_W - half : half, type: WidthType.DXA },
                margins: { left: 0, right: j ? 0 : mm(6), top: 0, bottom: 0 },
                children: [g ? skillCell(g, withIcons) : new Paragraph({})],
              }),
          ),
        }),
      );
    }
    return new Table({ width: { size: BODY_W, type: WidthType.DXA }, columnWidths: [half, BODY_W - half], layout: TableLayoutType.FIXED, borders: noBorders, rows });
  };

  const doc = new Document({
    creator: name,
    title: `${name} Resume`,
    styles: { default: { document: { run: { font: SANS, size: 21, color: C.text } } } },
    numbering: {
      config: [
        {
          reference: "dots",
          levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: mm(4.5), hanging: mm(3.5) } }, run: { color: C.pinkInk } } }],
        },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 0, bottom: mm(10), left: SIDE, right: SIDE, header: 0, footer: 0 } } },
        children: [
          header,
          heading("Profile", true),
          para(summary),
          heading("Experience"),
          ...jobs.flatMap((j) => item(j, j.org)),
          heading("Education"),
          ...education.flatMap((e) => item(e, e.org)),
          heading("Projects"),
          ...projects.flatMap((p) => item(p, p.tag)),
          heading("Skills"),
          label("Day to day"),
          twoCols(daily, true),
          label("Have used in the past"),
          twoCols(past, false),
          heading("Interests"),
          para(interests),
        ],
      },
    ],
  });
  writeFileSync(file, await Packer.toBuffer(doc));
}
