import style from "./top-bar.module.css"
import {useState} from "react";
import {useNavigate} from "react-router";

export default function TopBar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  
  return (
    <header className={style["topbar"]}>
      <form className={style["search"]} role="search" onSubmit= {(e) => {
        e.preventDefault();
        if(query.trim()){
          navigate("/search/"+ encodeURIComponent(query.trim()));
        } else {
          navigate("/");
        }
      }}>
        <input type="search" placeholder="Search books, authors, or genres" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search books, authors, or genres"/>
      </form>
    </header>
  );
}