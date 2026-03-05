const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();

const Movie = require('./models/movie'); 
const Serie = require('./models/serie');

const PORT = 3000;

const path = require('path');
app.use(express.static(path.join(__dirname,'public')));/*front*/

app.use(cors());
app.use(bodyParser.json());

// Archivos de datos
const moviesFile = 'Movies.txt';
const seriesFile = 'series.txt';

// Helper: leer archivo non-blocking y convertir a objetos
function readFile(file, type, callback) {
  fs.readFile(file, 'utf8', (err, data) => {
    if (err) return callback(err);
    const lines = data.trim().split('\n');
    const items = lines.map(line => {
      const parts = line.split(',').map(p => p.trim());
      if (type === 'movie') {
          return new Movie(parts[0], parts[1], parts[2]);
      } else if (type === 'series') {
        return new Serie(parts[0],parts[1],parts[2]);
      }
    });
    callback(null, items);
  });
}

// Helper: escribir archivo
function writeFile(file, items,  callback) {
  const lines = items.map(item =>{
    if(item instanceof Movie || item instanceof Serie){
      return item.toString();
    }
    return ''; //o lanzar error
  });
  fs.writeFile(file, lines.join('\n'), callback);
  }

// GET: películas o series
app.get('/catalogo', (req, res) => {
  const type = req.query.type; // "movie" o "series"
  if (type !== 'movie' && type !== 'series') {
    return res.status(400).json({ error: 'Tipo inválido' });
  }
  const file = type === 'movie' ? moviesFile : seriesFile;
  readFile(file, type, (err, items) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(items);
  });
});

// POST: agregar película o serie
app.post('/catalogo', (req, res) => {
  const type = req.query.type; // "movie" o "series"
  const data = req.body;

  //  Validación inicial
  if (!data || !type) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  // Validación específica según tipo
  if (type === 'movie') {
    if (!data.name || !data.director || !data.year) {
      return res.status(400).json({ error: 'Faltan campos en la película' });
    }
  } else if (type === 'series') {
    if (!data.name || !data.year || !data.seasons) {
      return res.status(400).json({ error: 'Faltan campos en la serie' });
    }
  } else {
    return res.status(400).json({ error: 'Tipo inválido' });
  }

  // Normalización de strings
  data.name = data.name.trim();
  if (data.director) data.director = data.director.trim();
  data.year = data.year.trim();
  if (data.seasons) data.seasons = data.seasons.trim();

  // Leer archivo y agregar nueva entrada
  const file = type === 'movie' ? moviesFile : seriesFile;

  readFile(file, type, (err, items) => {
    if (err) return res.status(500).json({ error: err.message });

    if(type === 'movie'){
      const nueva = new Movie(data.name, data.director,data.year);
      items.push(nueva);
    }else{
      const nueva = new Serie (data.name, data.year, data.seasons);
      items.push(nueva);
    }

    writeFile(file, items, err => {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ message: `${type} agregada correctamente` });
    });
  });
});

// DELETE: eliminar por nombre
app.delete('/catalogo/:type/:name', (req, res) => {
  const { type, name } = req.params;
  if (!name || (type !== 'movie' && type !== 'series'))
    return res.status(400).json({ error: 'Parámetros inválidos' });

  const file = type === 'movie' ? moviesFile : seriesFile;
  readFile(file, type, (err, items) => {
    if (err) return res.status(500).json({ error: err.message });
    const filtered = items.filter(item => item.name !== name);

    writeFile(file, filtered, err => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: `${type} eliminada correctamente` });
    });
  });
});

// Rechazar otros métodos
app.all('/catalogo', (req, res) => {
  if (!['GET', 'POST', 'DELETE'].includes(req.method))
    return res.status(405).json({ error: 'Método no permitido' });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

