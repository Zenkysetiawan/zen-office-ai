function ResetCameraButton({ onReset }) {
  return (
    <button
      onClick={onReset}
      className="fixed bottom-6 right-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded shadow-lg transition-colors"
    >
      Reset Camera
    </button>
  )
}

export default ResetCameraButton
