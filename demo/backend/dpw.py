
def count_die(layout):

    full=sum(1 for d in layout if d["type"]=="full")
    partial=sum(1 for d in layout if d["type"]=="partial")
    invalid=sum(1 for d in layout if d["type"]=="invalid")

    return {
        "full_die":full,
        "partial_die":partial,
        "invalid_die":invalid,
        "total_die":full+partial
    }
