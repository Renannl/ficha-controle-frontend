import PrintViewFotos from "./PrintViewFotos";

export default function PrintViewFotosTecnicas({ ficha, isBook = false }) {
  return (
    <PrintViewFotos
      ficha={ficha}
      isBook={isBook}
      titulo="RELATÓRIO TÉCNICO FOTOGRÁFICO"
    />
  );
}
