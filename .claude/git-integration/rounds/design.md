# Git in glass — a design, for review

## What git is to glass

Git is an integration, a program serving the engine, as the location is: the second built.
It ships what it is in its own store, `integrations/git/.glass` (its root, standing on glass,
its types, and the wholes it projects into), and running on a machine it serves that same
store with the repository as it stands. Not running, strata serves the store as kept: the
types, and empty wholes.

The repository stays sovereign and apart (16/19): nothing of git is copied into strata. A
holon in git's store is git's, read from git each time; reliability rests on git's own
content hashes (16/29), named in every holon that has one.

## Its holons

The root `git` holds:

- `types`: commit, branch, directory, file, changes.
- `head`: where the working tree stands: the branch checked out (points), the commit (points),
  detached or not.
- `branches`: each branch, local and remote-tracking, named by its name (`main`,
  `origin/main`, `claude/git-integration-54c8cf`). A branch points at its commit.
- `commits`: every commit reachable from any ref. A commit says its message, author, when,
  its sha, and points at its parents, and at every path it `touches`: each file it changed
  and every directory above it (merges: what they brought into their first parent).
- `tree`: the working tree as it is on disk, tracked and untracked-not-ignored: directories
  holding entries by name, files with their path, size, the blob sha git holds for them,
  and their text where the bytes are UTF-8. A `.glass` folder is a store, already in the
  field through strata, so it is not descended into: it is a directory pointing at that
  store's root.
- `changes`: what the working tree holds that HEAD does not: each path, how it stands in
  the index and in the tree (added, modified, deleted, renamed, untracked), and the file.

Addresses follow names: `@git:tree/wiki/".glass"`, `@git:branches/main`.

## Ids

Projected holons get derived ids (`stores/ids.ts`: top bit set, never minted by the engine,
already allowed by the commit rules). A path's id is derived from the path, so a file keeps
its id across versions and a commit's `touches` points at the same holon the tree holds
(19/23, 19/24). A branch's from its name. A commit's from its committer time in the id's
moment and its sha in the count, so commits sort by when they were born as minted ids do.
Every derived key is salted by the repository's first commit, so two repositories never
share an id.

## How it moves

The store keeps only the present, as the location and the buffer do: its heads are named by
a fingerprint of git's state (refs, HEAD, status, and the size and time of each changed
file), and it moves when that changes. While subscribed it watches `.git` and the working
tree; unsubscribed, a read checks the fingerprint first. A read at a head it had answers the
present, as a buffer does.

## Git's commits and glass's commits

Git's commits are holons in git's store, data, not the store's own commits: the store's own
history is only its moves. Whether git's commits are commits as strata's are stays open
(16/21); this reads them, and decides nothing there.

## Read-only

Every offer is refused, saying git is read here and not yet written through the field.
Committing, branching and editing files through the field (16/7, "Git goes both ways") wait
on the author: which edits a file holon takes, whether a commit in glass becomes a git
commit, and who runs it.

## What derives

Nothing derivable is projected: what a branch holds that main does not is a function of the
parents, `follow` and `minus`, written in the language:

    let ancestors = c => follow([c], x => x.parents) | map(e => e.to) | concat([c])
    minus(ancestors(@git:branches/X.commit), ancestors(@git:branches/main.commit))

The commits touching a store: `find(?c, [?c, "touches", @git:tree/wiki/".glass"])`.

## How it is started

The location is started by the page. On a machine nothing starts integrations yet; `ask.ts`
mounts each `.glass` as kept. So `stores.ts` names what this machine runs in place of what is
kept: git, over the repository the code lies in. That one line waits on the session
designing how the engine runs programs.

## Left out, on purpose

- Writing to git.
- A file's versions through git's log (the store's `versions` question): next.
- The published reach: reading git as plain files from the site's origin (19/22, 19/24).
- The stores read through git rather than from their folders (19/20).
- Directories and files as one type given by git, FTP, HTTP and the file system (16/29).
- Tags, stashes, worktrees other than this one.
