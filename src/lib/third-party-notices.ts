import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ELEMENTS } from "@/data/elements";
import { absoluteUrl } from "./seo";

/**
 * The text of /third-party-notices.txt, put together at build time from the installed packages and third-party/.
 * Server only. Why each part is there: docs/licenses.md.
 */

export const NOTICES_PATH = "/third-party-notices.txt";

/** Packages whose code or styles reach the browser; their own dependencies are added by runtimePackages(). */
const SHIPPED = ["react", "react-dom", "next", "@swc/helpers", "three", "@react-three/fiber", "lucide-react", "tailwindcss"];
/** Build tools and server code that next depends on but that the static site does not contain. */
const NOT_FOLLOWED = new Set(["next", "@swc/helpers"]);

const packageDir = (name: string) => join(process.cwd(), "node_modules", name);
const readText = (...path: string[]) => readFileSync(join(...path), "utf8").replace(/\r\n/g, "\n").trim();

/** Packages published without their licence file. */
const MISSING_LICENSES: Record<string, string> = {
  "@react-three/fiber": readText(process.cwd(), "third-party/react-three-fiber-LICENSE.txt"),
};

function runtimePackages(): string[] {
  const found = new Set<string>();
  const add = (name: string) => {
    if (found.has(name) || name.startsWith("@types/")) return;
    found.add(name);
    if (NOT_FOLLOWED.has(name)) return;
    const { dependencies = {} } = JSON.parse(readText(packageDir(name), "package.json")) as {
      dependencies?: Record<string, string>;
    };
    Object.keys(dependencies).forEach(add);
  };
  SHIPPED.forEach(add);
  return [...found].sort();
}

function packageNotice(name: string): string {
  const { version, license } = JSON.parse(readText(packageDir(name), "package.json"));
  const file = readdirSync(packageDir(name)).find((entry) => /^licen[cs]e(\.|$)/i.test(entry));
  const text = file ? readText(packageDir(name), file) : MISSING_LICENSES[name];
  if (!text) throw new Error(`${name} has no licence file; add one to third-party/`);
  return `${name} ${version}（${license}）\n\n${text}`;
}

const heading = (title: string) => `${"=".repeat(72)}\n${title}\n${"=".repeat(72)}`;

export function thirdPartyNotices(): string {
  const thirdParty = (file: string) => readText(process.cwd(), "third-party", file);
  const photos = ELEMENTS.flatMap(({ number, nameZh, image }) =>
    image
      ? [
          `${number} ${nameZh}：${image.captionZh}\n  作者：${image.author}\n  授權：${image.license}${image.licenseUrl ? ` ${new URL(image.licenseUrl, absoluteUrl("/")).href}` : ""}\n  來源：${image.sourceUrl}`,
        ]
      : [],
  );
  return `${[
    "Periodic 3D：第三方授權聲明\n\n本檔列出網站使用的第三方資料、照片、字型與程式。各項目依其自己的條款授權，不屬於本專案原創內容的授權範圍。",
    heading("資料"),
    "注音與同音字\n國家教育研究院 2015 化學名詞-化學元素\n此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。\n政府資料開放授權條款：https://data.gov.tw/license\n資料集：https://data.gov.tw/dataset/14843",
    "元素符號、英文名稱、分類與電子排布\nPubChem, National Library of Medicine (US)\nhttps://pubchem.ncbi.nlm.nih.gov/periodic-table/",
    "標準原子量與最穩定同位素\nIUPAC Commission on Isotopic Abundances and Atomic Weights (CIAAW)，© CIAAW\nhttps://www.ciaaw.org/",
    "電子排布交叉核對\nNIST Atomic Spectra Database, NIST Standard Reference Database 78. © U.S. Department of Commerce on behalf of the United States. All rights reserved.\nhttps://doi.org/10.18434/T4W30F",
    "注音交叉核對\n中華民國教育部《重編國語辭典修訂本》，創用 CC 姓名標示-禁止改作 3.0 臺灣\nhttps://dict.revised.moe.edu.tw/",
    heading("照片（Wikimedia Commons，縮小尺寸，內容未修改）"),
    ...photos,
    `94 鈽與 93 錼的照片來自 Los Alamos National Laboratory，依其要求附上聲明：\n\n${thirdParty("los-alamos-notice.txt")}`,
    heading("字型"),
    `Lato\n\n${thirdParty("lato-OFL.txt")}`,
    `Geist Mono\n\n${thirdParty("geist-mono-OFL.txt")}`,
    heading("程式"),
    ...runtimePackages().map(packageNotice),
  ].join("\n\n")}\n`;
}
