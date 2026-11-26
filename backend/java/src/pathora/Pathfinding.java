package pathora;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

/**
 * Server-side, four-directional A* and Lee (BFS) for unweighted obstacle grids.
 * The browser ONLY displays results returned by this Java implementation.
 */
public final class Pathfinding {
    private Pathfinding() {}
    private static final int[] DR = {-1, 1, 0, 0};
    private static final int[] DC = {0, 0, -1, 1};
    public record Point(int row, int col) { }

    public record Result(String algorithmName, List<Point> path,
                         List<Point> exploredNodes, List<List<Point>> searchSteps,
                         double executionTime, int nodesExplored, int pathLength, boolean pathFound) {
        public String toJson() {
            return "{\"algorithmName\":" + quote(algorithmName)
                + ",\"path\":" + points(path)
                + ",\"exploredNodes\":" + points(exploredNodes)
                + ",\"searchSteps\":" + steps(searchSteps)
                + ",\"executionTime\":" + executionTime
                + ",\"nodesExplored\":" + nodesExplored
                + ",\"pathLength\":" + pathLength
                + ",\"pathFound\":" + pathFound + "}";
        }
    }

    public static Result astar(int[][] grid, Point start, Point goal) {
        return solve(grid, start, goal, true);
    }
    public static Result lee(int[][] grid, Point start, Point goal) {
        return solve(grid, start, goal, false);
    }

    public static String benchmark(int[][] grid, Point start, Point goal) {
        // Five measured trials after one warm-up, with alternating order.
        astar(grid, start, goal);
        lee(grid, start, goal);
        double[] aTimes = new double[5];
        double[] lTimes = new double[5];
        Result a = null, l = null;
        for (int i = 0; i < 5; i++) {
            if ((i & 1) == 0) {
                a = astar(grid, start, goal); l = lee(grid, start, goal);
            } else {
                l = lee(grid, start, goal); a = astar(grid, start, goal);
            }
            aTimes[i] = a.executionTime;
            lTimes[i] = l.executionTime;
        }
        Arrays.sort(aTimes);
        Arrays.sort(lTimes);
        Result medianA = new Result(a.algorithmName, a.path, a.exploredNodes, a.searchSteps,
                aTimes[2], a.nodesExplored, a.pathLength, a.pathFound);
        Result medianL = new Result(l.algorithmName, l.path, l.exploredNodes, l.searchSteps,
                lTimes[2], l.nodesExplored, l.pathLength, l.pathFound);
        return "{\"astar\":" + medianA.toJson() + ",\"lee\":" + medianL.toJson() + "}";
    }

    private record QueueNode(int row, int col, int cost, int priority, long order) { }

    private static Result solve(int[][] grid, Point start, Point goal, boolean heuristic) {
        long startNano = System.nanoTime();
        String name = heuristic ? "A* Search" : "Lee's Algorithm (BFS)";
        int rows = grid.length;
        int cols = rows > 0 ? grid[0].length : 0;
        List<Point> explored = new ArrayList<>();
        List<Point> path = new ArrayList<>();
        if (rows == 0 || cols == 0 || !inside(start.row, start.col, rows, cols)
                || !inside(goal.row, goal.col, rows, cols)
                || grid[start.row][start.col] == 1 || grid[goal.row][goal.col] == 1) {
            return finish(name, startNano, explored, path, rows, cols);
        }
        int[][] cost = new int[rows][cols];
        int[][] parent = new int[rows][cols];
        boolean[][] closed = new boolean[rows][cols];
        for (int r = 0; r < rows; r++) {
            Arrays.fill(cost[r], Integer.MAX_VALUE);
            Arrays.fill(parent[r], -1);
        }
        cost[start.row][start.col] = 0;
        if (heuristic) {
            PriorityQueue<QueueNode> queue = new PriorityQueue<>(
                Comparator.comparingInt(QueueNode::priority).thenComparingLong(QueueNode::order));
            long order = 0;
            queue.add(new QueueNode(start.row, start.col, 0, manhattan(start, goal), order++));
            while (!queue.isEmpty()) {
                QueueNode current = queue.poll();
                int r = current.row, c = current.col;
                if (closed[r][c] || current.cost != cost[r][c]) continue;
                closed[r][c] = true;
                explored.add(new Point(r, c));
                if (r == goal.row && c == goal.col) break;
                for (int i = 0; i < 4; i++) {
                    int nr = r + DR[i], nc = c + DC[i];
                    if (!inside(nr, nc, rows, cols) || grid[nr][nc] == 1 || closed[nr][nc]) continue;
                    int next = cost[r][c] + 1;
                    if (next < cost[nr][nc]) {
                        cost[nr][nc] = next;
                        parent[nr][nc] = r * cols + c;
                        int priority = next + manhattan(new Point(nr,nc), goal);
                        queue.add(new QueueNode(nr, nc, next, priority, order++));
                    }
                }
            }
        } else {
            ArrayDeque<Point> queue = new ArrayDeque<>();
            queue.add(start);
            closed[start.row][start.col] = true;
            while (!queue.isEmpty()) {
                Point current = queue.removeFirst();
                int r = current.row, c = current.col;
                explored.add(current);
                if (r == goal.row && c == goal.col) break;
                for (int i = 0; i < 4; i++) {
                    int nr = r + DR[i], nc = c + DC[i];
                    if (!inside(nr, nc, rows, cols) || grid[nr][nc] == 1 || closed[nr][nc]) continue;
                    closed[nr][nc] = true;
                    cost[nr][nc] = cost[r][c] + 1;
                    parent[nr][nc] = r * cols + c;
                    queue.addLast(new Point(nr, nc));
                }
            }
        }
        if (closed[goal.row][goal.col]) {
            for (int at = goal.row * cols + goal.col; at >= 0; ) {
                int r = at / cols, c = at % cols;
                path.add(new Point(r,c));
                at = parent[r][c];
            }
            java.util.Collections.reverse(path);
        }
        return finish(name, startNano, explored, path, rows, cols);
    }

    private static Result finish(String name, long started, List<Point> explored,
                                 List<Point> path, int rows, int cols) {
        int batch = Math.max(1, rows * cols / 400);
        List<List<Point>> steps = new ArrayList<>();
        for (int i = 0; i < explored.size(); i += batch) {
            steps.add(new ArrayList<>(explored.subList(i, Math.min(explored.size(), i + batch))));
        }
        double millis = Math.round((System.nanoTime() - started) / 1000.0) / 1000.0;
        return new Result(name, path, explored, steps, millis,
                explored.size(), path.isEmpty() ? 0 : path.size() - 1, !path.isEmpty());
    }

    private static boolean inside(int r, int c, int rows, int cols) {
        return r >= 0 && r < rows && c >= 0 && c < cols;
    }
    private static int manhattan(Point a, Point b) {
        return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
    }
    private static String quote(String v) {
        return "\"" + v.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }
    private static String points(List<Point> ps) {
        StringBuilder b = new StringBuilder("[");
        for (Point p : ps) {
            if (b.length() > 1) b.append(',');
            b.append("{\"row\":").append(p.row).append(",\"col\":").append(p.col).append('}');
        }
        return b.append(']').toString();
    }
    private static String steps(List<List<Point>> batches) {
        StringBuilder b = new StringBuilder("[");
        for (List<Point> ps : batches) {
            if (b.length() > 1) b.append(',');
            b.append(points(ps));
        }
        return b.append(']').toString();
    }
}
