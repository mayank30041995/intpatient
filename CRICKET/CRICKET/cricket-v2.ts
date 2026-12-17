let myTarget = 1500; // Default ceiling for non-chasing innings

class Player {
  name: string;
  isBatsman: boolean;
  isHomeTeam: boolean;
  runs: number;
  ballsFaced: number;
  isOut: boolean;
  team: Team;
  lastBallRuns: number;

  constructor(
    name: string,
    isBatsman: boolean,
    isHomeTeam: boolean = false,
    team: Team,
  ) {
    this.name = name;
    this.isBatsman = isBatsman;
    this.isHomeTeam = isHomeTeam;
    this.runs = 0;
    this.ballsFaced = 0;
    this.isOut = false;
    this.team = team;
    this.lastBallRuns = 0;
  }

  resetForInnings(): void {
    this.runs = 0;
    this.ballsFaced = 0;
    this.isOut = false;
    this.lastBallRuns = 0;
  }

  async bat(): Promise<void> {
    if (this.isBatsman) {
      const runOptions = [0, 1, 2, 3, 4, 6];
      const probabilities = [75, 14, 5, 0.2, 3.6, 2.2];

      const randomPick = Math.random() * 100;
      let cumulativeProbability = 0;

      for (let i = 0; i < runOptions.length; i++) {
        cumulativeProbability += probabilities[i];

        if (randomPick < cumulativeProbability) {
          this.lastBallRuns = runOptions[i];
          this.runs += runOptions[i];
          break;
        }
      }

      let FOW = this.isHomeTeam ? 0.011 : 0.012;

      if (Math.random() < FOW) {
        this.isOut = true;
        console.log(`${this.name} is OUT! ❌`);
      }

      if (!this.isOut && this.team.wickets > 8) {
        if (Math.random() < 0.02) {
          this.isOut = true;
          console.log(`${this.name} is OUT! ❌`);
        }
      }

      this.ballsFaced++;
      console.log(
        `\x1b[1;33m🏏 ${this.name} • ${this.ballsFaced} balls • ${
          this.lastBallRuns === 4
            ? "⚡ FOUR"
            : this.lastBallRuns === 6
              ? "🚀 SIX"
              : `🔸 ${this.lastBallRuns} run`
        }\x1b[0m`,
      );
    }
  }

  getTotalScore(): string {
    return `${this.name}: ${this.runs} runs Of ${this.ballsFaced} ball`;
  }

  getBallFaced(): string {
    return `${this.ballsFaced}`;
  }
}

interface FallOfWicket {
  wicket: number;
  score: number;
  overs: string;
  batsman: string;
}

interface InningsSummary {
  inningsNumber: number;
  runs: number;
  wickets: number;
  overs: string;
  runRate: string;
  scorecard: { name: string; runs: number; balls: number; isOut: boolean }[];
  fallOfWickets: FallOfWicket[];
}

class Team {
  name: string;
  players: Player[] = [];
  totalRuns: number = 0;
  matchTotalRuns: number = 0;
  wickets: number = 0;
  overs: number = 0;
  ballsBowled: number = 0;
  fallOfWickets: FallOfWicket[] = [];
  inningsHistory: InningsSummary[] = [];

  constructor(name: string) {
    this.name = name;
  }

  resetForInnings(): void {
    this.totalRuns = 0;
    this.wickets = 0;
    this.overs = 0;
    this.ballsBowled = 0;
    this.fallOfWickets = [];
    this.players.forEach((p) => p.resetForInnings());
  }

  saveInningsSummary(inningsNumber: number): void {
    this.inningsHistory.push({
      inningsNumber,
      runs: this.totalRuns,
      wickets: this.wickets,
      overs: this.getOvers(),
      runRate: this.getRunRate(this.ballsBowled, this.totalRuns),
      scorecard: this.players.map((p) => ({
        name: p.name,
        runs: p.runs,
        balls: p.ballsFaced,
        isOut: p.isOut,
      })),
      fallOfWickets: [...this.fallOfWickets],
    });
  }

  recordFallOfWicket(player: Player): void {
    this.fallOfWickets.push({
      wicket: this.wickets,
      score: this.totalRuns,
      overs: this.getOvers(),
      batsman: player.name,
    });
  }

  getRunRate(balls: number, runs: number): string {
    if (balls <= 0) return "0.00";
    const oversDecimal = balls / 6;
    return (runs / oversDecimal).toFixed(2);
  }

  addPlayer(player: Player) {
    this.players.push(player);
  }

  showStatus(oppositionTeam?: Team, isFirstInningsOfMatch: boolean = false) {
    console.log(`\n${this.name}'s Current Status:`);
    let statusLine = `Total Runs: ${this.totalRuns}, Wickets: ${
      this.wickets
    }, Overs: ${this.getOvers()}, Run Rate: ${this.getRunRate(
      this.ballsBowled,
      this.totalRuns,
    )}`;

    if (oppositionTeam && !isFirstInningsOfMatch) {
      const diff = this.matchTotalRuns - oppositionTeam.matchTotalRuns;
      if (diff > 0) {
        statusLine += ` | Lead by ${diff} runs`;
      } else if (diff < 0) {
        statusLine += ` | Trail by ${Math.abs(diff)} runs`;
      } else {
        statusLine += ` | Scores are Level`;
      }
    }

    console.log(statusLine);
  }

  getOvers(): string {
    const overs = Math.floor(this.ballsBowled / 6);
    const balls = this.ballsBowled % 6;
    return `${overs}.${balls}`;
  }

  async batInInnings(
    target: number,
    isFourthInnings: boolean,
    matchState: { ballsRemaining: number },
    oppositionTeam?: Team,
    isFirstInningsOfMatch: boolean = false,
  ): Promise<{ targetReached: boolean; matchBallsExhausted: boolean }> {
    let overRuns = 0;
    let ballCountInOver = 0;

    let strikerIndex = 0;
    let nonStrikerIndex = 1;
    let nextBatsmanIndex = 2;
    let wicketFellThisBall = false;

    let striker = this.players[strikerIndex];
    let nonStriker = this.players[nonStrikerIndex];

    while (
      nextBatsmanIndex <= this.players.length &&
      this.wickets < 10 &&
      matchState.ballsRemaining > 0
    ) {
      console.log(`Bowler bowls to ${striker.name}...`);

      await new Promise((resolve) => setTimeout(resolve, 7000));

      await striker.bat();

      this.ballsBowled++;
      matchState.ballsRemaining--;

      this.totalRuns += striker.lastBallRuns;
      this.matchTotalRuns += striker.lastBallRuns;
      overRuns += striker.lastBallRuns;

      console.table({
        StrikerName: `${striker.name} - ${striker.runs} (${striker.ballsFaced})`,
        NonStriker: `${nonStriker.name} - ${nonStriker.runs} (${nonStriker.ballsFaced})`,
        Score: `${this.totalRuns}/${this.wickets} (${this.getOvers()} ov)`,
        OversLeftInMatch: Math.floor(matchState.ballsRemaining / 6),
      });

      console.log("--------------------------------------------------");

      // Bowled/Caught/LBW Dismissal
      if (striker.isOut) {
        wicketFellThisBall = true;
        this.wickets++;
        this.recordFallOfWicket(striker);

        if (nextBatsmanIndex < this.players.length) {
          strikerIndex = nextBatsmanIndex;
          nextBatsmanIndex++;
          console.log(`${this.players[strikerIndex].name} is the new striker.`);
          striker = this.players[strikerIndex];
        } else {
          break;
        }
      } else {
        // Rotate strike on odd runs
        if (striker.lastBallRuns === 1 || striker.lastBallRuns === 3) {
          [strikerIndex, nonStrikerIndex] = [nonStrikerIndex, strikerIndex];
          striker = this.players[strikerIndex];
          nonStriker = this.players[nonStrikerIndex];
        }
      }

      // Run-out check
      if (!striker.isOut && !nonStriker.isOut && Math.random() < 0.0045) {
        const strikerRunOut = Math.random() < 0.5;

        if (strikerRunOut) {
          striker.isOut = true;
          console.log(`${striker.name} is RUN OUT! ❌`);
          this.wickets++;
          this.recordFallOfWicket(striker);
          wicketFellThisBall = true;

          if (nextBatsmanIndex < this.players.length) {
            strikerIndex = nextBatsmanIndex;
            nextBatsmanIndex++;
            console.log(`${this.players[strikerIndex].name} is the new striker.`);
          } else {
            break;
          }
        } else {
          nonStriker.isOut = true;
          console.log(`${nonStriker.name} is RUN OUT! ❌`);
          this.wickets++;
          this.recordFallOfWicket(nonStriker);
          wicketFellThisBall = true;

          if (nextBatsmanIndex < this.players.length) {
            nonStrikerIndex = nextBatsmanIndex;
            nextBatsmanIndex++;
            console.log(
              `${this.players[nonStrikerIndex].name} is the new non-striker.`,
            );
          } else {
            break;
          }
        }

        striker = this.players[strikerIndex];
        nonStriker = this.players[nonStrikerIndex];
      }

      ballCountInOver++;

      // Check if 4th innings target is chased down
      if (isFourthInnings && this.totalRuns >= target) {
        console.log(`${this.name} has reached the target of ${target}! 😁`);
        return { targetReached: true, matchBallsExhausted: false };
      }

      // Optional Declaration logic
      if (!isFourthInnings && this.totalRuns >= target) {
        console.log(`${this.name} declares at ${this.totalRuns}/${this.wickets}! 📣`);
        break;
      }

      if (ballCountInOver === 6) {
        this.overs += 1;
        console.log(`Over completed. Runs in this over: ${overRuns}`);

        overRuns = 0;
        ballCountInOver = 0;

        if (!wicketFellThisBall) {
          [strikerIndex, nonStrikerIndex] = [nonStrikerIndex, strikerIndex];
          striker = this.players[strikerIndex];
          nonStriker = this.players[nonStrikerIndex];
        }

        wicketFellThisBall = false;
        this.showStatus(oppositionTeam, isFirstInningsOfMatch);

        if (isFourthInnings) {
          console.log(
            `--------------------- Target: ${target} | Need ${
              target - this.totalRuns
            } runs to win ---------------------`,
          );
        }

        await new Promise((resolve) => setTimeout(resolve, 8000));
      }
    }

    const matchBallsExhausted = matchState.ballsRemaining <= 0;
    if (matchBallsExhausted) {
      console.log("⏰ Time expired! All 450 Test match overs completed.");
    } else {
      console.log(
        `${this.name} innings completed. Total Runs: ${this.totalRuns}/${this.wickets}`,
      );
    }

    this.showStatus(oppositionTeam, isFirstInningsOfMatch);
    return { targetReached: false, matchBallsExhausted };
  }
}

class Match {
  India: Team;
  Australia: Team;
  totalOvers: number;
  maxBallsInMatch: number;
  days: number;
  defaultCap: number;
  followOnEnforced: boolean = false;
  resultText: string = "";

  constructor(defaultCap: number) {
    this.India = new Team("India");
    this.Australia = new Team("Australia");
    this.days = 5;
    this.totalOvers = 90 * this.days;
    this.maxBallsInMatch = this.totalOvers * 6;
    this.defaultCap = defaultCap;
  }

  createTeams() {
  const indiaBatsmen = [
  'Yashaswi Jaiswal',
  'KL Rahul',
  'Shubman Gill (c)',
  'Sai Sudharsan',
  'Rishabh Pant',
  'Washington Sundar',
  'Dhruv Jurel',
  'Nitish Kumar Reddy',
  'Ravindra Jadeja',
  'Jasprit Bumrah',
  'kuldeep yadav',
];

  const australiaBatsmen = [
  "Usman Khawaja",
  "Jake Weatherald",
  "Marnus Labuschagne",
  "Steve Smith",
  "Travis Head",
  "Cameron Green",
  "Alex Carey",
  "Mitchell Starc",
  "Nathan Lyon",
  "Brendan Doggett",
  "Scott Boland"
];

    indiaBatsmen.forEach((name) => {
      this.India.addPlayer(new Player(name, true, true, this.India));
    });

    australiaBatsmen.forEach((name) => {
      this.Australia.addPlayer(new Player(name, true, false, this.Australia));
    });
  }

  async playMatch() {
    this.createTeams();
    const matchState = { ballsRemaining: this.maxBallsInMatch };

    // ================= 1ST INNINGS (India) =================
    console.log("\n🏏 === 1ST INNINGS: India === 🏏");
    const inn1 = await this.India.batInInnings(
      this.defaultCap,
      false,
      matchState,
      this.Australia,
      true,
    );
    this.India.saveInningsSummary(1);
    if (inn1.matchBallsExhausted) return this.finalizeDraw();

    // ================= 2ND INNINGS (INDIA) =================
    console.log("\n🏏 === 2ND INNINGS: INDIA === 🏏");
    const inn2 = await this.Australia.batInInnings(
      this.defaultCap,
      false,
      matchState,
      this.India,
      false,
    );
    this.Australia.saveInningsSummary(1);
    if (inn2.matchBallsExhausted) return this.finalizeDraw();

    // Check Follow-On (200+ run lead in a 5-day Test)
    const firstInningsLead = this.India.totalRuns - this.Australia.totalRuns;
    if (firstInningsLead >= 200 && Math.random() < 0.7) {
      this.followOnEnforced = true;
      console.log(
        `\n📢 India leads by ${firstInningsLead} runs and ENFORCES THE FOLLOW-ON!`,
      );
    }

    if (this.followOnEnforced) {
      // ================= 3RD INNINGS (INDIA FOLLOWING ON) =================
      console.log("\n🏏 === 3RD INNINGS: INDIA (FOLLOW-ON) === 🏏");
      this.Australia.resetForInnings();
      const inn3 = await this.Australia.batInInnings(
        this.defaultCap,
        false,
        matchState,
        this.India,
        false,
      );
      this.Australia.saveInningsSummary(2);

      if (this.Australia.matchTotalRuns < this.India.matchTotalRuns) {
        if (inn3.matchBallsExhausted) return this.finalizeDraw();
        const margin = this.India.matchTotalRuns - this.Australia.matchTotalRuns;
        this.resultText = `🏆 India won by an innings and ${margin} runs!`;
        return;
      }

      if (inn3.matchBallsExhausted) return this.finalizeDraw();

      // ================= 4TH INNINGS (India CHASING) =================
      const target = this.Australia.matchTotalRuns - this.India.matchTotalRuns + 1;
      console.log(`\n🏏 === 4TH INNINGS: India (TARGET: ${target}) === 🏏`);
      this.India.resetForInnings();
      const inn4 = await this.India.batInInnings(
        target,
        true,
        matchState,
        this.Australia,
        false,
      );
      this.India.saveInningsSummary(2);

      this.evaluateFourthInningsResult(
        this.India,
        this.Australia,
        inn4.targetReached,
        inn4.matchBallsExhausted,
      );
    } else {
      // ================= 3RD INNINGS (India) =================
      console.log("\n🏏 === 3RD INNINGS: India === 🏏");
      this.India.resetForInnings();
      const inn3 = await this.India.batInInnings(
        this.defaultCap,
        false,
        matchState,
        this.Australia,
        false,
      );
      this.India.saveInningsSummary(2);
      if (inn3.matchBallsExhausted) return this.finalizeDraw();

      if (this.Australia.matchTotalRuns > this.India.matchTotalRuns) {
        const margin = this.Australia.matchTotalRuns - this.India.matchTotalRuns;
        this.resultText = `🏆 Australia won by an innings and ${margin} runs!`;
        return;
      }

      // ================= 4TH INNINGS (INDIA CHASING) =================
      const target = this.India.matchTotalRuns - this.Australia.matchTotalRuns + 1;
      console.log(`\n🏏 === 4TH INNINGS: INDIA (TARGET: ${target}) === 🏏`);
      this.Australia.resetForInnings();
      const inn4 = await this.Australia.batInInnings(
        target,
        true,
        matchState,
        this.India,
        false,
      );
      this.Australia.saveInningsSummary(2);

      this.evaluateFourthInningsResult(
        this.Australia,
        this.India,
        inn4.targetReached,
        inn4.matchBallsExhausted,
      );
    }
  }

  evaluateFourthInningsResult(
    chasingTeam: Team,
    bowlingTeam: Team,
    targetReached: boolean,
    matchBallsExhausted: boolean,
  ) {
    if (
      targetReached ||
      chasingTeam.matchTotalRuns >= bowlingTeam.matchTotalRuns + 1
    ) {
      this.resultText = `🏆 ${chasingTeam.name} won by ${10 - chasingTeam.wickets} wickets!`;
    } else if (matchBallsExhausted) {
      this.finalizeDraw();
    } else if (chasingTeam.matchTotalRuns === bowlingTeam.matchTotalRuns) {
      this.resultText = "🤝 Match Tied! (Historic Test Tie)";
    } else {
      const margin = bowlingTeam.matchTotalRuns - chasingTeam.matchTotalRuns;
      this.resultText = `🏆 ${bowlingTeam.name} won by ${margin} runs!`;
    }
  }

  finalizeDraw() {
    this.resultText = "🤝 Match Drawn (Time / 450 Overs Expired).";
  }

  printFullMatchReport() {
    console.log("\n==================================================");
    console.log(`MATCH RESULT: ${this.resultText}`);
    console.log("==================================================\n");

    // Same-line summary list of both innings for each team with Run Rate
    console.log("========== INNINGS SUMMARY ==========");
    [this.India, this.Australia].forEach((team) => {
      team.inningsHistory.forEach((inn) => {
        console.log(
          `${team.name} (Inn ${inn.inningsNumber}): ${inn.runs}/${inn.wickets} (${inn.overs} ov) | RR: ${inn.runRate}`,
        );
      });
    });

    // Detailed scorecards and Fall of Wickets
    [this.India, this.Australia].forEach((team) => {
      team.inningsHistory.forEach((inn) => {
        console.log(
          `\n========== ${team.name.toUpperCase()} - INNINGS ${inn.inningsNumber} (${inn.runs}/${inn.wickets} in ${inn.overs} ov | RR: ${inn.runRate}) ==========`,
        );
        inn.scorecard.forEach((p) => {
          console.log(
            `${p.name.padEnd(20)} - ${p.runs} (${p.balls}) ${p.isOut ? "OUT" : "NOT OUT"}`,
          );
        });

        console.log(
          `\n--- Fall of Wickets (${team.name} Inn ${inn.inningsNumber}) ---`,
        );
        if (inn.fallOfWickets.length === 0) {
          console.log("No wickets fell.");
        } else {
          inn.fallOfWickets.forEach((fow) => {
            console.log(
              `${fow.wicket}-${fow.score} (${fow.overs} ov) - ${fow.batsman}`,
            );
          });
        }
      });
    });
  }
}

const match = new Match(myTarget);

match.playMatch().then(() => {
  match.printFullMatchReport();
});