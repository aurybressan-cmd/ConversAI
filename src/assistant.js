const { getAnswerFromKB } = require("./database");

function generateReply(prompt)
{
  const testoInput = prompt.toLowerCase().trim();
  
  return getAnswerFromKB(testoInput).then(rispostaTrovata =>
  {
    let rispostaSimulata = "";

    if (rispostaTrovata)
    {
      rispostaSimulata = rispostaTrovata;
    } else {
      rispostaSimulata = "Non sono addestrato per rispondere a questa domanda specifica. Posso aiutarti con altro?";    
    }

    return new Promise((resolve) =>
    {
      setTimeout(() => resolve(rispostaSimulata), 500);
    });
  });
}

module.exports = { generateReply };