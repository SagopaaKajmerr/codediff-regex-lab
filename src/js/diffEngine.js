export function computeLineDiff(leftText = "", rightText = "") {
  const leftLines = String(leftText).split(/\r?\n/);
  const rightLines = String(rightText).split(/\r?\n/);
  const n = leftLines.length;
  const m = rightLines.length;

  // LCS DP table
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (leftLines[i] === rightLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const hunks = [];
  let i = 0;
  let j = 0;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  while (i < n && j < m) {
    if (leftLines[i] === rightLines[j]) {
      hunks.push({ type: "equal", leftNum: i + 1, rightNum: j + 1, text: leftLines[i] });
      unchanged++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      hunks.push({ type: "remove", leftNum: i + 1, rightNum: null, text: leftLines[i] });
      removed++;
      i++;
    } else {
      hunks.push({ type: "add", leftNum: null, rightNum: j + 1, text: rightLines[j] });
      added++;
      j++;
    }
  }

  while (i < n) {
    hunks.push({ type: "remove", leftNum: i + 1, rightNum: null, text: leftLines[i] });
    removed++;
    i++;
  }

  while (j < m) {
    hunks.push({ type: "add", leftNum: null, rightNum: j + 1, text: rightLines[j] });
    added++;
    j++;
  }

  return { hunks, stats: { added, removed, unchanged } };
}
