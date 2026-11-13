import type { Movie } from '../shared/game.ts';

// Featured posters for the launch screen. The daily lineup is selected separately.
export const launchPosters: Readonly<Record<string, readonly [Movie, Movie] | undefined>> = {
  'all': [
    { id: 'tt1375666', title: "Inception", year: 2010 },
    { id: 'tt6751668', title: "Parasite", year: 2019 },
  ],
  'decade-1980': [
    { id: 'tt0080684', title: "The Empire Strikes Back", year: 1980 },
    { id: 'tt0088763', title: "Back to the Future", year: 1985 },
  ],
  'decade-1990': [
    { id: 'tt0107290', title: "Jurassic Park", year: 1993 },
    { id: 'tt0137523', title: "Fight Club", year: 1999 },
  ],
  'decade-2000': [
    { id: 'tt0172495', title: "Gladiator", year: 2000 },
    { id: 'tt0209144', title: "Memento", year: 2000 },
  ],
  'decade-2010': [
    { id: 'tt1285016', title: "The Social Network", year: 2010 },
    { id: 'tt2582802', title: "Whiplash", year: 2014 },
  ],
  'decade-2020': [
    { id: 'tt15398776', title: "Oppenheimer", year: 2023 },
    { id: 'tt1517268', title: "Barbie", year: 2023 },
  ],
  'genre-action': [
    { id: 'tt0468569', title: "The Dark Knight", year: 2008 },
    { id: 'tt0095016', title: "Die Hard", year: 1988 },
  ],
  'genre-adventure': [
    { id: 'tt0120737', title: "The Lord of the Rings: The Fellowship of the Ring", year: 2001 },
    { id: 'tt0082971', title: "Raiders of the Lost Ark", year: 1981 },
  ],
  'genre-animation': [
    { id: 'tt0910970', title: "WALL·E", year: 2008 },
    { id: 'tt0110357', title: "The Lion King", year: 1994 },
  ],
  'genre-comedy': [
    { id: 'tt0120382', title: "The Truman Show", year: 1998 },
    { id: 'tt0993846', title: "The Wolf of Wall Street", year: 2013 },
  ],
  'genre-crime': [
    { id: 'tt0068646', title: "The Godfather", year: 1972 },
    { id: 'tt0110912', title: "Pulp Fiction", year: 1994 },
  ],
  'genre-drama': [
    { id: 'tt0111161', title: "The Shawshank Redemption", year: 1994 },
    { id: 'tt0109830', title: "Forrest Gump", year: 1994 },
  ],
  'genre-family': [
    { id: 'tt0099785', title: "Home Alone", year: 1990 },
    { id: 'tt0083866', title: "E.T. the Extra-Terrestrial", year: 1982 },
  ],
  'genre-fantasy': [
    { id: 'tt0417741', title: "Harry Potter and the Half-Blood Prince", year: 2009 },
    { id: 'tt0167260', title: "The Lord of the Rings: The Return of the King", year: 2003 },
  ],
  'genre-history': [
    { id: 'tt0112573', title: "Braveheart", year: 1995 },
    { id: 'tt0108052', title: "Schindler's List", year: 1993 },
  ],
  'genre-horror': [
    { id: 'tt0081505', title: "The Shining", year: 1980 },
    { id: 'tt0078748', title: "Alien", year: 1979 },
  ],
  'genre-mystery': [
    { id: 'tt0114369', title: "Se7en", year: 1995 },
    { id: 'tt1130884', title: "Shutter Island", year: 2010 },
  ],
  'genre-romance': [
    { id: 'tt0338013', title: "Eternal Sunshine of the Spotless Mind", year: 2004 },
    { id: 'tt0120338', title: "Titanic", year: 1997 },
  ],
  'genre-science-fiction': [
    { id: 'tt0133093', title: "The Matrix", year: 1999 },
    { id: 'tt0816692', title: "Interstellar", year: 2014 },
  ],
  'genre-thriller': [
    { id: 'tt0102926', title: "The Silence of the Lambs", year: 1991 },
    { id: 'tt2267998', title: "Gone Girl", year: 2014 },
  ],
  'genre-war': [
    { id: 'tt0361748', title: "Inglourious Basterds", year: 2009 },
    { id: 'tt0120815', title: "Saving Private Ryan", year: 1998 },
  ],
};
