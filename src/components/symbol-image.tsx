export const SymbolImage = ({ partyId }: { partyId: number }) => {
  const imageUrl = `https://result.election.gov.np/Images/Symbols/${partyId}.jpg`

  return (
    <img
      src={imageUrl}
      alt={`Symbol ${partyId}`}
      className="w-6 h-6 object-contain"
    />
  )
}
