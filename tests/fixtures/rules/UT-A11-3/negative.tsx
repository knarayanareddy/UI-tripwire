export function MenuButton({ openMenu }: { openMenu: () => void }) {
  return <button type="button" onClick={() => openMenu()}>Menu</button>;
}
