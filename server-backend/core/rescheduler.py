def score_slot(slot, task):

    score = 0

    # priority weight
    if task.priority == "high":
        score += 5
    elif task.priority == "medium":
        score += 3
    else:
        score += 1

    # proximity (closer is better)
    proximity = abs((slot[0] - task.deadline).total_seconds())

    score += max(0, 10000 - proximity)

    return score


def choose_best_slot(slots, task):

    best = None
    best_score = -1

    for s in slots:
        sc = score_slot(s, task)

        if sc > best_score:
            best_score = sc
            best = s

    return best