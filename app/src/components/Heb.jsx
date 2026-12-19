import { useStore } from "../store";
// Greek text (polytonic). size is relative; the reader's text-size setting scales it.
export default function Heb({ children, size = 1, className = "", ...rest }) {
  const s = useStore().settings.size;
  return <span lang="grc" className={"ar " + className} style={{ fontSize: `calc(${size}em * ${s})` }} {...rest}>{children}</span>;
}
