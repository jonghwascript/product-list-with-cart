import products from '../data.json'

function App() {
  // 개발 환경 확인용: data.json이 잘 불러와지는지 콘솔에서 확인해 보세요.
  console.log(products)

  return (
    <>
      <main>
        <h1>Desserts</h1>
        <p>{products.length} products loaded. Start building here!</p>
      </main>

      <footer className="attribution">
        Challenge by <a href="https://www.frontendmentor.io?ref=challenge">Frontend Mentor</a>.
        Coded by <a href="#">Your Name Here</a>.
      </footer>
    </>
  )
}

export default App
