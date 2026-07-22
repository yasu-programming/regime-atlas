import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CountryDetail } from "../src/components/CountryDetail";
import { Legend } from "../src/components/Legend";
import { YearSlider } from "../src/components/YearSlider";

describe("Legend", () => {
  it("3種類の体制ラベルを表示する", () => {
    const html = renderToStaticMarkup(createElement(Legend));
    expect(html).toContain("社会主義");
    expect(html).toContain("資本主義");
    expect(html).toContain("植民地・その他");
  });
});

describe("CountryDetail", () => {
  it("日本語名と明示された体制期間を表示する", () => {
    const html = renderToStaticMarkup(
      createElement(CountryDetail, { entityName: "China", onClose: vi.fn() })
    );
    expect(html).toContain("中国");
    expect(html).toContain("1949年〜現在: 社会主義");
    expect(html).toContain("People&#x27;s Republic of China");
  });
});

describe("YearSlider", () => {
  it("年範囲、現在年、再生ボタンを表示する", () => {
    const html = renderToStaticMarkup(
      createElement(YearSlider, { year: 1960, onChange: vi.fn() })
    );
    expect(html).toContain('min="1917"');
    expect(html).toContain('max="2026"');
    expect(html).toContain('value="1960"');
    expect(html).toContain("再生");
  });
});
