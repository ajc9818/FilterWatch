// FilterWatch Data Layer: Structured Streaming Availability Catalog
const STREAMING_CATALOG = [
  {
    id: 1,
    title: "Interstellar",
    year: 2014,
    type: "Movie",
    genre: "Sci-Fi / Drama",
    rating: "PG-13",
    availability: [
      { platform: "Paramount+", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $14.99 Buy" },
      { platform: "Apple TV+", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $14.99 Buy" }
    ]
  },
  {
    id: 2,
    title: "Breaking Bad",
    year: 2008,
    type: "TV Show",
    genre: "Crime / Drama",
    rating: "TV-MA",
    availability: [
      { platform: "Netflix", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Buy Season", price: "$14.99 / Season" }
    ]
  },
  {
    id: 3,
    title: "The Dark Knight",
    year: 2008,
    type: "Movie",
    genre: "Action / Crime",
    rating: "PG-13",
    availability: [
      { platform: "Max", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $14.99 Buy" }
    ]
  },
  {
    id: 4,
    title: "The Bear",
    year: 2022,
    type: "TV Show",
    genre: "Drama / Comedy",
    rating: "TV-MA",
    availability: [
      { platform: "Hulu", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Disney+", tier: "sub", label: "Included (Bundle)", price: "$0.00" }
    ]
  },
  {
    id: 5,
    title: "Dune: Part Two",
    year: 2024,
    type: "Movie",
    genre: "Sci-Fi / Adventure",
    rating: "PG-13",
    availability: [
      { platform: "Max", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$5.99 Rent / $19.99 Buy" },
      { platform: "Apple TV+", tier: "rent", label: "Rent / Buy", price: "$5.99 Rent / $19.99 Buy" }
    ]
  },
  {
    id: 6,
    title: "The Office",
    year: 2005,
    type: "TV Show",
    genre: "Comedy",
    rating: "TV-14",
    availability: [
      { platform: "Peacock", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Buy Episode / Season", price: "$1.99 / Ep" }
    ]
  },
  {
    id: 7,
    title: "John Wick",
    year: 2014,
    type: "Movie",
    genre: "Action / Thriller",
    rating: "R",
    availability: [
      { platform: "Peacock", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Tubi", tier: "free", label: "Free with Ads", price: "FREE" },
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $9.99 Buy" }
    ]
  },
  {
    id: 8,
    title: "Attack on Titan",
    year: 2013,
    type: "TV Show",
    genre: "Anime / Action",
    rating: "TV-MA",
    availability: [
      { platform: "Crunchyroll", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Hulu", tier: "sub", label: "Included with Subscription", price: "$0.00" }
    ]
  },
  {
    id: 9,
    title: "Spider-Man: Across the Spider-Verse",
    year: 2023,
    type: "Movie",
    genre: "Animation / Action",
    rating: "PG",
    availability: [
      { platform: "Netflix", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $14.99 Buy" }
    ]
  },
  {
    id: 10,
    title: "Kitchen Nightmares",
    year: 2007,
    type: "TV Show",
    genre: "Reality",
    rating: "TV-14",
    availability: [
      { platform: "Tubi", tier: "free", label: "Free with Ads", price: "FREE" },
      { platform: "Pluto TV", tier: "free", label: "Free with Ads", price: "FREE" },
      { platform: "Hulu", tier: "sub", label: "Included with Subscription", price: "$0.00" }
    ]
  },
  {
    id: 11,
    title: "Severance",
    year: 2022,
    type: "TV Show",
    genre: "Sci-Fi / Thriller",
    rating: "TV-MA",
    availability: [
      { platform: "Apple TV+", tier: "sub", label: "Included with Subscription", price: "$0.00" }
    ]
  },
  {
    id: 12,
    title: "The Truman Show",
    year: 1998,
    type: "Movie",
    genre: "Comedy / Drama",
    rating: "PG",
    availability: [
      { platform: "Pluto TV", tier: "free", label: "Free with Ads", price: "FREE" },
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $12.99 Buy" }
    ]
  },
  {
    id: 13,
    title: "Stranger Things",
    year: 2016,
    type: "TV Show",
    genre: "Sci-Fi / Horror",
    rating: "TV-14",
    availability: [
      { platform: "Netflix", tier: "sub", label: "Included with Subscription", price: "$0.00" }
    ]
  },
  {
    id: 14,
    title: "Oppenheimer",
    year: 2023,
    type: "Movie",
    genre: "Biography / Drama",
    rating: "R",
    availability: [
      { platform: "Peacock", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$5.99 Rent / $19.99 Buy" }
    ]
  },
  {
    id: 15,
    title: "The Mandalorian",
    year: 2019,
    type: "TV Show",
    genre: "Sci-Fi / Action",
    rating: "TV-14",
    availability: [
      { platform: "Disney+", tier: "sub", label: "Included with Subscription", price: "$0.00" }
    ]
  },
  {
    id: 16,
    title: "Inception",
    year: 2010,
    type: "Movie",
    genre: "Sci-Fi / Action",
    rating: "PG-13",
    availability: [
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $14.99 Buy" },
      { platform: "Apple TV+", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $14.99 Buy" }
    ]
  },
  {
    id: 17,
    title: "The Boys",
    year: 2019,
    type: "TV Show",
    genre: "Action / Sci-Fi",
    rating: "TV-MA",
    availability: [
      { platform: "Prime Video", tier: "sub", label: "Included with Subscription", price: "$0.00" }
    ]
  },
  {
    id: 18,
    title: "Parasite",
    year: 2019,
    type: "Movie",
    genre: "Thriller / Drama",
    rating: "R",
    availability: [
      { platform: "Max", tier: "sub", label: "Included with Subscription", price: "$0.00" },
      { platform: "Tubi", tier: "free", label: "Free with Ads", price: "FREE" },
      { platform: "Prime Video", tier: "rent", label: "Rent / Buy", price: "$3.99 Rent / $14.99 Buy" }
    ]
  }
];
