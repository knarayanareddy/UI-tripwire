export function MenuButton({ openMenu }: { openMenu: () => void }) {
  return <div onClick={() => openMenu()}>Menu</div>;
}
