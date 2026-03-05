class Serie {
  constructor(name, year, seasons) {
    this.name = name;
    this.year = year;
    this.seasons = seasons;
  }

  toString() {
    return `${this.name}, ${this.year}, ${this.seasons}`;
  }
}

module.exports = Serie;