import { describe, expect, test } from "vitest";
import {
  type CommandOutput,
  type CommandRunner,
  commandOutputFromError,
  commitRangeProblems,
  gitCommandRunner,
} from "#source/checks/commit-range.ts";

describe("commit range", () => {
  test("accepts an empty log and reports invalid subjects", () => {
    expect(commitRangeProblems(runner({ status: 0, stdout: "\n" }))).toEqual([]);
    expect(commitRangeProblems(runner({ status: 0, stdout: "feat: add a change\n\n" }))).toEqual(
      [],
    );
    expect(
      commitRangeProblems(
        runner({ status: 0, stdout: "feat: add a change\nchore: tidy\nwip: tidy\n" }),
      ),
    ).toEqual(["Commits that are not Conventional Commits:", "chore: tidy", "wip: tidy"]);
  });

  test("reports a failed git read", () => {
    expect(commitRangeProblems(runner({ status: 1, stdout: "" }))).toEqual([
      "Could not read commits from origin/main to HEAD.",
    ]);
  });

  test("reads command failures without treating them as success", () => {
    expect(commandOutputFromError("missing")).toEqual({ status: 1, stdout: "" });
    expect(commandOutputFromError(null)).toEqual({ status: 1, stdout: "" });
    expect(commandOutputFromError({})).toEqual({ status: 1, stdout: "" });
    expect(commandOutputFromError({ status: 2, stdout: "partial" })).toEqual({
      status: 2,
      stdout: "partial",
    });
    expect(commandOutputFromError({ status: "bad", stdout: 4 })).toEqual({ status: 1, stdout: "" });
    const parent = { status: 3, stdout: "from-parent" };
    const child: object = Object.create(parent);
    expect(commandOutputFromError(child)).toEqual({ status: 1, stdout: "" });
  });

  test("runs git", () => {
    expect(gitCommandRunner([]).status).toBe(1);
    expect(gitCommandRunner(["git", "--version"]).status).toBe(0);
    expect(gitCommandRunner(["git", "log", "not-a-real-ref"]).status).not.toBe(0);
    expect(commitRangeProblems(gitCommandRunner)).toEqual([]);
  });
});

function runner(output: CommandOutput): CommandRunner {
  return () => output;
}
