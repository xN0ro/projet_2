import { useState } from "react";

export default function SearchBar({ defaultValue = "", onSearch, placeholder = "Recherche..." }) {
  const [value, setValue] = useState(defaultValue);

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(value);
  }

  return (
    <form className="toolbar-search" onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value)}
      />
      <button className="btn" type="submit">
        Rechercher
      </button>
    </form>
  );
}
