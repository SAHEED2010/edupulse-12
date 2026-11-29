"""Hypothetical homogeneous-book scenarios; integer minor currency units."""
def assess(learners, books, budget, new_cost, reuse_cost, stock):
    values=(learners,books,budget,new_cost,reuse_cost,stock)
    if any(type(x) is not int or x<0 for x in values) or books==0 or new_cost==0:
        raise ValueError('Nonnegative integers required; books and new cost must be positive')
    demand=learners*books
    def scenario(mode):
        if mode=='new':
            capacity=min(demand,budget//new_cost)
        elif mode=='reuse':
            capacity=min(demand,stock,budget//reuse_cost if reuse_cost else demand)
        elif reuse_cost<=new_cost:
            r=min(stock,demand,budget//reuse_cost if reuse_cost else demand)
            capacity=min(demand,r+(budget-r*reuse_cost)//new_cost)
        else:
            capacity=min(demand,budget//new_cost)
        supplied=capacity//books*books
        reused=supplied if mode=='reuse' else min(stock,supplied) if mode=='mixed' and reuse_cost<=new_cost else 0
        new=supplied-reused
        cost=new*new_cost+reused*reuse_cost
        return dict(learners=supplied//books,new=new,reused=reused,cost=cost,remaining=budget-cost,unmet=learners-supplied//books,equal_reach_savings=supplied*new_cost-cost)
    return {'new_only':scenario('new'),'reuse_only':scenario('reuse'),'mixed':scenario('mixed')}
