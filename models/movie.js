
class Movie {
  constructor(name, director, year) {
    this.name= name;
    this.director = director;
    this.year = year;
  }

  toString() {
    return `${this.name}, ${this.director}, ${this.year}`;
  }
}

module.exports = Movie;