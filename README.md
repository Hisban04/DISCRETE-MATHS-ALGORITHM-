# Flight Finder – Intelligent Airline Route Optimization System

## 1. Project overview
This interactive web application demonstrates how a real-world airline-style network can be represented as a directed, weighted graph and explored with BFS, DFS and Dijkstra's algorithm.

**Important distinction about the data:** the included airport records are a small OpenFlights-derived educational sample. The included route connections are a curated sample for demonstrating graph algorithms; they are not claimed to be a verified current airline schedule. The application also supports importing airport and route CSV files and adding airports/connections manually, so the algorithms work on changed input data.

## 2. How to run
1. Extract `Flight_Finder_Final_Project.zip`.
2. Open the `flight_finder_final` folder.
3. Double-click `index.html` in a modern browser.
4. Choose departure and destination airports.
5. Select BFS, DFS or Dijkstra and click **Run algorithm**.
6. Use Previous / Next to inspect each execution step.
7. Add airports or directed connections, or import CSV data, and run an algorithm again.

No server or third-party graph library is required. Internet is only needed for the optional Google Font; the application itself works offline with fallback fonts.

## 3. Problem statement
Finding a route through a network of connected airports is a graph problem. The application demonstrates three different route-search goals:
- BFS: route with the fewest flight connections (edges).
- DFS: first route discovered through depth-first exploration.
- Dijkstra: route with the minimum sum of edge distances.

These goals are different and may produce different routes.

## 4. Dataset and source
The airport names, IATA codes and coordinates in the included small sample are based on the OpenFlights airport database:
https://openflights.org/data.php

OpenFlights provides airport and route data. Its data page notes that route data ceased being updated by its provider in June 2014. Therefore, the included route list is explicitly a small curated educational graph and is not represented as current operational flight data. To use a public route extract, download an airport CSV and route CSV from the OpenFlights data page, prepare them using the headers below, and import them in the application.

**Airport CSV required headers:** `iata,airport_name,city,country,latitude,longitude`
**Route CSV required headers:** `source_iata,destination_iata`

Rows without valid airport codes/coordinates or route endpoints that do not exist in the loaded airport list are ignored. The import feature expects a simple comma-separated CSV with one header row; quoted values containing commas are not supported by this lightweight parser.

OpenFlights data is distributed under the Open Database License (ODbL). Review the source page for license and attribution requirements before redistributing a modified dataset:
https://openflights.org/data.php

## 5. Graph representation
- Vertices (V): airports.
- Directed edges (E): one-way connections from source airport to destination airport.
- Weight: great-circle distance between airport coordinates, in kilometres.
- Directed graph: A → B does not imply B → A. Add the reverse connection separately if it exists.
- Weighted graph: each edge has a non-negative distance weight.

The included graph has 14 airport vertices and 54 directed connections.

## 6. Distance calculation
The application calculates approximate great-circle distance using the Haversine formula:
- Convert latitude and longitude differences to radians.
- Calculate the Haversine value.
- Multiply the central angle by Earth's approximate radius (6,371 km).

This is a mathematical edge weight and is not necessarily the actual flown distance, which can vary due to flight paths, airspace and operational factors.

## 7. Algorithms and pseudocode

### A. Breadth First Search (BFS)
**Purpose:** find a route with the fewest edges in an unweighted graph.

**Pseudocode**
1. Create a queue and insert the starting airport.
2. Mark the starting airport as visited.
3. While the queue is not empty:
   - Remove the first airport from the queue.
   - If it is the destination, stop.
   - For every unvisited outgoing neighbour, mark it visited, record its parent and add it to the queue.
4. Reconstruct the route by following parent links from destination to source.

**Time complexity:** O(V + E) with an adjacency-list graph.
**Space complexity:** O(V).

### B. Depth First Search (DFS)
**Purpose:** explore one branch as deeply as possible before backtracking; return the first path discovered.

**Pseudocode**
1. Mark the current airport as visited.
2. If it is the destination, return success.
3. For each unvisited outgoing neighbour:
   - Record the current airport as its parent.
   - Recursively explore the neighbour.
   - If the destination is found, return success.
4. If no unvisited neighbour leads to the destination, backtrack.

**Time complexity:** O(V + E) with an adjacency-list graph.
**Space complexity:** O(V), including recursion and visited/parent storage.

**Important:** DFS does not guarantee the fewest stops or minimum distance. The returned path depends on the order in which neighbours are stored.

### C. Dijkstra's shortest-path algorithm
**Purpose:** find the minimum total edge weight when all weights are non-negative.

**Pseudocode**
1. Set source distance to 0; set all other distances to infinity.
2. Select the unvisited vertex with the smallest tentative distance.
3. Mark it visited.
4. For each unvisited outgoing neighbour:
   - Calculate candidate = current distance + edge weight.
   - If candidate is smaller than the neighbour's known distance, update its distance and parent.
5. Repeat until destination is selected or no reachable unvisited vertex remains.
6. Reconstruct the route using parent links.

**Time complexity in this application:** O(V² + E), because the next minimum-distance airport is selected by scanning all vertices.
**Space complexity:** O(V).

A priority queue version can achieve O((V + E) log V) with an adjacency list.

## 8. How the application meets the assignment
- Real-world graph problem: airport route network.
- Public dataset source: OpenFlights airport data identified and credited.
- Graph model: vertices, directed edges and distance weights described.
- Three graph algorithms: BFS, DFS and Dijkstra implemented directly in JavaScript; no ready-made graph algorithm function is used.
- User input: departure, destination, algorithm selection, airport/route addition and CSV import.
- Step-by-step visualization: visited airports, current airport, explored connection and route are highlighted; Previous/Next steps are available.
- Clear outputs: route, number of stops, total distance and visited-airport count.
- Input data: the algorithms run on the current in-memory graph, which changes when users add/import data.

## 9. Suggested manual demonstration for presentation
Use KHI as the source and LHR as the destination:
1. Run BFS and explain queue operations and why it minimizes the number of edges.
2. Run DFS and explain recursive exploration and backtracking. Emphasize that the first path is not guaranteed to be shortest.
3. Run Dijkstra and explain tentative distances, selecting the smallest unvisited distance and updating neighbours.
4. Add a new airport and a directed connection, then run an algorithm again to show that the graph accepts changed input.
5. Explain that the route weights are approximate geographic distances, not actual airline schedules.

For a manual dry run, use the exact graph and neighbour order shown in `script.js`; record the queue/visited order for BFS, recursion/backtracking for DFS, and tentative distance table for Dijkstra.

## 10. AI tools statement
AI assistance was used to help plan the project structure, draft the interface and review the algorithm implementation. The student must test the application, verify the algorithms, understand the source code and be able to explain or modify it during the presentation. Update this statement to accurately reflect the tools actually used by your group.

## 11. Limitations
- The included route connections are an educational sample, not a verified live timetable.
- Distances are great-circle approximations.
- The app does not check airline schedules, ticket prices, availability, visa rules or real flight operations.
- CSV import is a simple parser and expects the documented headers and straightforward comma-separated values.
- The graph display is a schematic network, not a geographic map.

## 12. Project files
- `index.html`: user interface.
- `style.css`: styling and responsive layout.
- `script.js`: graph data, distance calculation, algorithms, CSV import and visualization.
- `airports.csv`: included airport sample.
- `routes.csv`: included directed educational route sample.
- `README.md`: project report and technical documentation.
