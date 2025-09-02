import React, { useState } from "react";

function App() {
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handlePromptChange = (e) => {
    setPrompt(e.target.value);
  };

  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("prompt", prompt);

    const response = await fetch("http://localhost:5000/process", {
      method: "POST",
      body: formData,
    });

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "output.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };



  return (
    <div style={styles.container}>
      <h1 style={styles.title}>RFP2Proposal</h1>

      <input type="file" onChange={handleFileChange} style={styles.fileInput} />


      <textarea
        placeholder="Enter additional suggestions..."
        value={prompt}
        onChange={handlePromptChange}
        style={styles.textarea}
        disabled={!file}
      />

      <button
        onClick={handleSubmit}
        style={styles.button}
        disabled={!file}
      >
        Submit
      </button>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh", // makes the background fill the whole screen
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "20px",
    fontFamily: "'Press Start 2P', cursive",
    background: "linear-gradient(to bottom, #7fbcf1ff, #043235ff)", // blue gradient
    padding: "50px 20px",
  },
  title: {
    fontSize: "4rem",
    fontWeight: "bold",
    fontFamily: "'Press Start 2P', sans-serif"
  },
  fileInput: {
    padding: "12px 25px",
    fontSize: "1rem",
    fontWeight: "bold",
    color: "#000000ff",
    background: "linear-gradient(90deg, #4facfe, #00f2fe)",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
    transition: "all 0.3s ease",
  },
  fileName: {
    fontSize: "1rem",
    color: "#555",
  },
  textarea: {
    width: "50%",
    borderRadius: "8px",
    minHeight: "100px",
    padding: "10px",
    fontSize: "1rem",
  },
  button: {
    padding: "12px 25px",
    fontSize: "1rem",
    fontWeight: "bold",
    color: "#000000ff",
    background: "linear-gradient(90deg, #4facfe, #00f2fe)",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
    transition: "all 0.3s ease",
  },
};

export default App;
