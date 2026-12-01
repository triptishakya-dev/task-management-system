import type { ReactNode } from "react";
import { Card, Header, Metric } from "../admin/_components";

type CardItem = { title: string; detail: string; tone: "purple" | "blue" | "amber" | "green" };

const TONE_COLOR: Record<CardItem["tone"], string> = {
  purple: "var(--brand)",
  blue: "#2563eb",
  amber: "#d97706",
  green: "#059669",
};

/** Read-only summary screens for workspace sections that have no live data yet. */
export function TodoStaticPage({ eyebrow = "WORKSPACE", title, description, cards, children }: { eyebrow?: string; title: string; description: string; cards: CardItem[]; children?: ReactNode }) {
  return (
    <div className="ws-page">
      <Header eyebrow={eyebrow} title={title} description={description} />
      <div className="admin-grid metrics">
        <Metric label="ITEMS" value={String(cards.length)} />
        <Metric label="LAST UPDATED" value="Today" />
        <Metric label="WORKSPACE" value="REDS" />
      </div>
      <div className="admin-grid three" style={{ marginTop: 18 }}>
        {cards.map((card) => (
          <Card key={card.title} className="ws-static-card">
            <span className="board-dot" style={{ background: TONE_COLOR[card.tone] }} aria-hidden="true" />
            <h2>{card.title}</h2>
            <p>{card.detail}</p>
          </Card>
        ))}
      </div>
      {children && <div style={{ marginTop: 18 }}>{children}</div>}
    </div>
  );
}

export function StaticList({ title, items }: { title: string; items: string[] }): ReactNode {
  return (
    <Card title={title}>
      <ol className="admin-list ws-plain-list">
        {items.map((item, index) => (
          <li key={item}>
            <span>
              {item}
              <small>Item {String(index + 1).padStart(2, "0")}</small>
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
