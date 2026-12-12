import { useState } from "react";
import { usePoolData } from "../../PoolDataContext";
import fallback from "../../data/all-nba.json";
import type { AllNBAPlayer as Player, AllNBASnapshot } from "../../types";

const heading = "my-3 text-xl font-semibold sm:text-2xl";
const tiers = ["1st", "2nd", "3rd"];

function percent(value?: number | null) {
  if (value == null) return "—";
  if (value > 0 && value < .001) return "<0.1%";
  return (100 * value).toFixed(1) + "%";
}

function score(p: Player) {
  return p.points ?? p.probs?.reduce((sum, v, i) => sum + v * (i + 1), 0);
}

function projectedGames(p: Player) {
  if (!p.games || p.qualifying == null) return null;
  const played = p.games + Number(!!p.cup);
  return p.qualifying + (82 - p.games) * p.qualifying / played;
}

function behindPace(p: Player) {
  const pace = projectedGames(p);
  return pace != null && pace < 65;
}

function Portrait({ player: p, scale = 1, standings = false }: {
  player: Player; scale?: number; standings?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const value = score(p);
  return (
    <span className="relative inline-grid aspect-square place-items-center rounded-full bg-slate-100 ring-1 ring-slate-300"
      style={{ width: scale * 100 + "%" }}
      title={p.name + (value == null ? "" : " · " + value.toFixed(2) + " pts")}>
      {p.id && !failed ? (
        <img className="absolute h-full w-full rounded-full object-cover" alt={p.name}
          src={`https://cdn.nba.com/headshots/nba/latest/260x190/${p.id}.png`}
          onError={() => setFailed(true)} />
      ) : <span className="text-[10px]" aria-label={p.name}>{p.name.split(" ").slice(0, 2).map(n => n[0])}</span>}
      {p.injury && <span title={p.injury} aria-label={p.injury}
        className="absolute -top-1 -left-1 rounded-full bg-white text-xs leading-tight ring-1 ring-slate-300">🩹</span>}
      {standings && behindPace(p) && (
        <span role="img" title="Behind 65-game pace" aria-label="Behind 65-game pace"
          className="absolute bottom-0 right-0 grid size-3.5 translate-x-[20%] translate-y-[20%] place-items-center rounded-full bg-white text-[10px] leading-none ring-1 ring-red-300 md:size-4 md:text-xs">
          👟
        </span>
      )}
    </span>
  );
}

function Standings({ draft, final }: { draft: Player[]; final: boolean }) {
  const max = Math.max(...draft.map(p => score(p) ?? 0));
  const owners = Array.from(new Set(draft.map(p => p.owner))).map(owner => {
    const players = draft.filter(p => p.owner === owner);
    const total = players.reduce((sum, p) => sum + (score(p) ?? 0), 0);
    return { owner, players, total };
  }).sort((a, b) => b.total - a.total);
  return (
    <table aria-label="All-NBA standings" className="data-table standings-table w-full">
      <thead><tr className="bg-white"><th>Owner</th><th>{final ? "Points" : "Exp. pts"}</th><th>Players</th></tr></thead>
      <tbody>{owners.map(({ owner, players, total }) => (
        <tr key={owner} className="bg-white max-md:grid-cols-2 max-md:rounded-md max-md:p-2">
          <th className="max-md:text-left">{owner}</th>
          <td className="font-semibold tabular-nums max-md:text-right">
            {total.toFixed(final ? 0 : 2)}<span className="md:hidden">{final ? " pts" : " exp. pts"}</span>
          </td>
          <td className="col-span-2 md:w-[73%]">
            <div className="grid grid-cols-8 items-center justify-items-center gap-1 py-1 md:gap-3">
              {players.map(p => <Portrait key={p.name} player={p} standings
                scale={max ? .45 + .55 * (score(p) ?? 0) / max : 1} />)}
            </div>
          </td>
        </tr>
      ))}</tbody>
    </table>
  );
}

function Details({ player: p }: { player: Player }) {
  const n = p.qualifying;
  const pace = projectedGames(p);
  return (
    <div className="grid gap-3 p-3 text-left text-sm md:grid-cols-3">
      <div><strong>65-game pace</strong>
        {pace == null || n == null || !p.games ? <p>Game data unavailable</p> : <>
          {p.appearances != null && <p>{p.appearances} of {p.games} regular-season games played</p>}
          <p>{n} of 65 qualifying{p.cup ? " · includes NBA Cup final" : ""}</p>
          <p>{n >= 65 ? "Minimum reached" : n + 82 - p.games < 65 ? "Out of reach" :
            (pace >= 65 ? "On pace" : "Behind pace") + " · " + pace.toFixed(1) + " projected"}</p>
          {n < 65 && <p>{65 - n} needed in {82 - p.games} remaining</p>}
          {p.gamesAsOf && <p className="text-xs text-slate-500">As of {p.gamesAsOf}</p>}
        </>}
        {p.injury && <p>🩹 {p.injury}</p>}
      </div>
      <div><strong>All-NBA history</strong>
        {p.history.map((team, i) => <p key={i}>{2023 + i}–{24 + i} · {team ? tiers[team - 1] + " team" : "No selection"}</p>)}
      </div>
      <div><strong>Projection sources</strong>
        {tiers.map((tier, i) => <p key={tier}>{tier} · {p.direct?.[i] ? "All-NBA market" : p.mvp != null ? "MVP rank" : "Unpriced"}</p>)}
      </div>
    </div>
  );
}

function PlayerTable({ rows, draft, final }: { rows: Player[]; draft?: boolean; final: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <table aria-label={draft ? "Full draft" : "Undrafted MVP leaders"} className="data-table draft-table w-full text-sm tabular-nums md:text-base">
      <thead><tr className="bg-white">
        <th>{draft ? "Pick" : "#"}</th><th className="text-left">Player</th>
        {draft && <th>Owner</th>}<th>MVP</th>
        {tiers.map(t => <th key={t}>{t}</th>)}<th>{final ? "Points" : "Exp. pts"}</th>
      </tr></thead>
      {rows.map((p, i) => {
        const expanded = open === p.name;
        const highlight = draft && behindPace(p);
        const value = score(p);
        return (
          <tbody key={p.name}>
            <tr className={`draft-main cursor-pointer items-center max-md:grid-cols-5 max-md:gap-y-2 max-md:p-2 ${
              highlight ? "bg-red-100 hover:bg-red-200" : "bg-white hover:bg-slate-50"
            }`}
              onClick={() => setOpen(expanded ? null : p.name)}>
              <td className="max-md:hidden">{p.pick ?? i + 1}</td>
              <td className={draft ? "col-span-4" : "col-span-5"}>
                <button type="button" aria-expanded={expanded}
                  className="flex w-full cursor-pointer items-center gap-2 text-left font-medium">
                  <span aria-hidden className="text-slate-500">{expanded ? "▾" : "▸"}</span>
                  <span className="md:hidden">#{p.pick ?? i + 1}</span>
                  <span className="grid w-9 shrink-0"><Portrait player={p} /></span>
                  {highlight && <span className="sr-only">Behind 65-game pace</span>}
                  <span>{p.name} <small className="text-slate-500">{p.team}</small></span>
                </button>
              </td>
              {draft && <td className="max-md:text-xs">{p.owner}</td>}
              {[p.mvp, ...tiers.map((_, j) => p.direct?.[j] || p.mvp != null ? p.probs?.[j] : null)].map((v, j) => (
                <td key={j}><small className="block text-slate-500 md:hidden">{j ? tiers[j - 1] : "MVP"}</small>{percent(v)}</td>
              ))}
              <td className="font-semibold"><small className="block text-slate-500 md:hidden">{final ? "Pts" : "Exp. pts"}</small>
                {value == null ? "—" : value.toFixed(final ? 0 : 2)}
              </td>
            </tr>
            {expanded && <tr className="draft-detail bg-slate-50"><td colSpan={draft ? 8 : 7}><Details player={p} /></td></tr>}
          </tbody>
        );
      })}
    </table>
  );
}

function Rules() {
  return (
    <section className="mx-auto my-6 max-w-3xl space-y-3 text-sm sm:text-base">
      <h2 className={heading}>How Does It Work?</h2>
      <p>Each owner drafts eight players. First team earns 1 point, second earns 2 and third earns 3.
        Everyone else earns 0. The highest total wins once all three teams are announced.</p>
      <div className="bg-slate-50 py-3 font-serif text-xl italic">
        E[points] = P₁ + 2P₂ + 3P₃
      </div>
      <p>We use the midpoint of each two-sided Kalshi quote with a spread of 15¢ or less.
        For missing prices, we turn MVP rank <i>r</i> into a probability of finishing in the top <i>k</i>.
        The cutoffs are 5, 10 and 15. Tied players share the average across their ranks.</p>
      <div className="flex flex-wrap items-center justify-center gap-4 bg-slate-50 p-3 font-serif text-lg italic">
        <span>F<sub>k</sub>(r) = <span className="inline-flex flex-col align-middle">
          <span className="border-b">1</span><span>1 + e<sup>(r − k − ½) / 2</sup></span>
        </span></span>
        <span>P₁ = F₅</span><span>P₂ = F₁₀ − F₅</span><span>P₃ = F₁₅ − F₁₀</span>
      </div>
      <p>This is a rank estimate. We scale down estimates to fit the probability left by direct prices.
        If direct prices alone exceed 100%, we scale them to 100%. MVP percentages are normalized across
        the listed field. Portrait size follows points.</p>
      <p>Games of 20+ minutes count toward 65, plus up to two of 15–19 minutes.
        The NBA Cup final also counts toward eligibility, outside the 82 regular-season games.
        Pace uses the player’s qualifying rate and the current team’s remaining schedule. Trades and league exceptions can affect eligibility.
        Pace does not override market prices.</p>
    </section>
  );
}

export default function AllNBA() {
  const { payload, loading } = usePoolData();
  const saved: AllNBASnapshot = fallback;
  const data = payload?.allNBA ?? saved;
  // Keep dated game counts visible if only the odds feed refreshed.
  const rows = data.rows.map(p => {
    if (p.qualifying != null) return p;
    const prior = saved.rows.find(row => row.name === p.name);
    if (!prior) return p;
    const { appearances, games, qualifying, gamesAsOf, cup } = prior;
    return { ...p, appearances, games, qualifying, gamesAsOf, cup };
  });
  const draft = rows.filter(p => p.pick);
  const free = rows.filter(p => !p.pick);
  return (
    <>
      <p className="my-3 text-sm text-slate-600">2026–27 · {data.final ? "Final results" : "Projected standings"} · {" "}
        <a className="underline" href={data.source === "Kalshi" ? "https://kalshi.com/markets/kxnbamvp/nba-mvp/kxnbamvp-27" : "https://www.thespread.com/nba-futures/"}>{data.source}</a>
        {" "}odds · {data.updated.slice(0, 10)} {!payload?.allNBA && (loading ? "· Checking for updates…" : "· Saved MVP snapshot")}
      </p>
      <h2 className={heading}>{data.final ? "Final Standings" : "Current Standings"}</h2>
      <Standings draft={draft} final={data.final} />
      <p className="mt-2 text-sm text-slate-600">
        👟 Behind 65-game pace · highlighted red in the draft.{" "}
        {data.injuriesAvailable ? "🩹 Listed on ESPN’s injury report." : "Injury report unavailable."}
        {!data.final && " Unpriced chances (—) contribute zero to estimates."}
      </p>
      {free.length > 0 && (
        <h2 className={heading}>Top 5 Undrafted by MVP Odds</h2>
      )}
      <p className="mb-2 text-sm">Select a player for eligibility, All-NBA history and sources.</p>
      {free.length > 0 && <PlayerTable rows={free} final={data.final} />}
      <h2 className={heading}>Full Draft</h2>
      <PlayerTable rows={draft} draft final={data.final} />
      <Rules />
    </>
  );
}
