const button = document.getElementById('joke-btn');
const output = document.getElementById('joke-output');

button.addEventListener('click', async () => {
  // Deshabilitar el botón mientras esperamos
  button.disabled = true;
  output.textContent = 'Loading...';

  try {
    const response = await fetch('/api/joke', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();

    if (response.ok) {
      output.textContent = data.joke;
    } else {
      output.textContent = `Error: ${data.error}`;
    }

  } catch (error) {
    output.textContent = 'Network error. Please try again.';
    console.error('Error:', error);
  } finally {
    // Re-habilitar el botón
    button.disabled = false;
  }
});
