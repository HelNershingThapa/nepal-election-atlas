export const SymbolImage = ({ symbolId }: { symbolId: string }) => {
  const imageUrl = `https://result.election.gov.np/Images/Symbols/${symbolId}.jpg`

  return (
    <img
      src={imageUrl}
      alt={`Symbol ${symbolId}`}
      className="w-6 h-6 object-contain"
    />
  )
}
