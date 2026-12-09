"use client"

import React, { useState, useEffect, useCallback, useMemo } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Target, CheckCircle2, TrendingUp, Flame, Search, 
  Calculator, Brain, MessageSquare, ArrowRight, Clock,
  ListOrdered
} from "lucide-react"
import { MOCK_APTITUDE_QUESTIONS } from "@/lib/mock-aptitude"
import { analyticsService, aptitudeProgressService } from "@/features/analytics/services/analyticsService"
import type { AptitudeSessionRecord } from "@/features/analytics/types/analytics"
import type { AptitudeAnalyticsSummary } from "@/features/analytics/utils/analyticsCalculations"
import { domainEvents } from "@/shared/services/events/domainEvents"

const CATEGORIES = [
  {
    id: "Quantitative Aptitude",
    name: "Quantitative Aptitude",
    icon: Calculator,
    desc: "Percentages, Time & Work, Interest, Ratio",
    color: "text-primary",
    topics: ["Percentages", "Profit & Loss", "Ratio & Proportion", "Time & Work", "Time, Speed & Distance", "Simple & Compound Interest", "Averages", "Number System", "Permutation & Combination", "Probability"]
  },
  {
    id: "Logical Reasoning",
    name: "Logical Reasoning",
    icon: Brain,
    desc: "Number Series, Puzzles, Syllogism, Directions",
    color: "text-warning",
    topics: ["Number Series", "Coding-Decoding", "Blood Relations", "Direction Sense", "Syllogism", "Seating Arrangement", "Puzzles"]
  },
  {
    id: "Verbal Ability",
    name: "Verbal Ability",
    icon: MessageSquare,
    desc: "Comprehension, Grammar, Vocabulary",
    color: "text-info",
    topics: ["Reading Comprehension", "Sentence Correction", "Synonyms & Antonyms", "Para Jumbles", "Grammar", "Vocabulary"]
  }
]

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export default function AptitudeHubPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [aptitudeSummary, setAptitudeSummary] = useState<AptitudeAnalyticsSummary | null>(null)
  const [practiceSessions, setPracticeSessions] = useState<AptitudeSessionRecord[]>([])

  const loadAptitudeStats = useCallback(async () => {
    try {
      const [report, sessions] = await Promise.all([
        analyticsService.getAnalyticsReport(),
        aptitudeProgressService.getUserSessions(),
      ])
      setAptitudeSummary(report.aptitude)
      setPracticeSessions(sessions.filter((s) => s.sessionKind !== "mock_test"))
    } catch {
      // Safe fallback to empty stats if storage read fails
    }
  }, [])

  useEffect(() => {
    let active = true
    void Promise.all([
      analyticsService.getAnalyticsReport(),
      aptitudeProgressService.getUserSessions(),
    ]).then(([report, sessions]) => {
      if (!active) return
      setAptitudeSummary(report.aptitude)
      setPracticeSessions(sessions.filter((s) => s.sessionKind !== "mock_test"))
    }).catch(() => {
      // Safe fallback to empty stats if storage read fails
    })

    const unsubscribe = domainEvents.subscribe("aptitude:changed", () => {
      if (!active) return
      void loadAptitudeStats()
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [loadAptitudeStats])

  const filteredCategories = CATEGORIES.filter(cat => {
    const searchMatch = cat.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        cat.topics.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    return searchMatch
  })

  const getCategoryCount = (catName: string) => {
    return MOCK_APTITUDE_QUESTIONS.filter(q => q.category === catName).length
  }

  const categoryStatsMap = useMemo(() => {
    const map = new Map<string, { progress: number; accuracy: number; attempted: number }>()
    for (const cat of CATEGORIES) {
      const matchingSessions = practiceSessions.filter((s) => s.category === cat.id)
      const attempted = matchingSessions.reduce((sum, s) => sum + s.attempted, 0)
      const correct = matchingSessions.reduce((sum, s) => sum + s.correct, 0)
      const totalCatalog = MOCK_APTITUDE_QUESTIONS.filter((q) => q.category === cat.name).length
      const progress = totalCatalog > 0 ? Math.min(100, Math.round((attempted / totalCatalog) * 100)) : 0
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0
      map.set(cat.id, { progress, accuracy, attempted })
    }
    return map
  }, [practiceSessions])

  const todayQuestionsAttempted = useMemo(() => {
    const todayKey = getLocalDateKey(new Date())
    return practiceSessions
      .filter((s) => {
        const parsed = new Date(s.completedAt)
        return !Number.isNaN(parsed.getTime()) && getLocalDateKey(parsed) === todayKey
      })
      .reduce((sum, s) => sum + s.attempted, 0)
  }, [practiceSessions])

  const dailyGoalTarget = 20
  const dailyGoalPercent = Math.min(100, Math.round((todayQuestionsAttempted / dailyGoalTarget) * 100))

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight flex items-center gap-3">
            <Target className="h-8 w-8 text-primary" />
            Aptitude Practice
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">Build speed, accuracy, and confidence for placement assessments.</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="shadow-sm border-border hover:border-primary/20 transition-colors">
          <CardContent className="p-4 flex flex-col gap-1">
            <div className="flex justify-between items-center text-muted-foreground mb-1">
              <span className="text-sm font-medium">Attempted</span>
              <ListOrdered className="h-4 w-4 text-primary" />
            </div>
            <span className="text-2xl font-bold">{aptitudeSummary?.questionsAttempted ?? 0}</span>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border hover:border-primary/20 transition-colors">
          <CardContent className="p-4 flex flex-col gap-1">
            <div className="flex justify-between items-center text-muted-foreground mb-1">
              <span className="text-sm font-medium">Correct</span>
              <CheckCircle2 className="h-4 w-4 text-success" />
            </div>
            <span className="text-2xl font-bold">{aptitudeSummary?.correctAnswers ?? 0}</span>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border hover:border-primary/20 transition-colors">
          <CardContent className="p-4 flex flex-col gap-1">
            <div className="flex justify-between items-center text-muted-foreground mb-1">
              <span className="text-sm font-medium">Accuracy</span>
              <TrendingUp className="h-4 w-4 text-info" />
            </div>
            <span className="text-2xl font-bold">
              {aptitudeSummary?.accuracyPercentage !== null && aptitudeSummary?.accuracyPercentage !== undefined
                ? `${aptitudeSummary.accuracyPercentage}%`
                : "—"}
            </span>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border hover:border-primary/20 transition-colors">
          <CardContent className="p-4 flex flex-col gap-1">
            <div className="flex justify-between items-center text-muted-foreground mb-1">
              <span className="text-sm font-medium">Sessions</span>
              <Flame className="h-4 w-4 text-warning" />
            </div>
            <span className="text-2xl font-bold">{aptitudeSummary?.sessionsCompleted ?? 0}</span>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Categories & Search) */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Question Bank</h2>
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search topics (e.g. Ratio)..." 
                className="pl-9 bg-card border-border shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredCategories.length > 0 ? (
              filteredCategories.map(cat => {
                const stats = categoryStatsMap.get(cat.id) ?? { progress: 0, accuracy: 0, attempted: 0 }
                return (
                <Card key={cat.id} className="flex flex-col border-border/60 hover:border-primary/40 hover:shadow-md transition-all group overflow-hidden bg-card/80 backdrop-blur-sm">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-2">
                      <div className={`p-2.5 rounded-xl bg-secondary/80 ${cat.color} group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300`}>
                        <cat.icon className="h-6 w-6" />
                      </div>
                      <Badge variant="outline" className="font-medium text-[10px] bg-background/50">
                        {getCategoryCount(cat.name)} Qs
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{cat.name}</CardTitle>
                    <CardDescription className="line-clamp-1">{cat.desc}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto pt-0 pb-5 space-y-4">
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-muted-foreground font-medium">Attempted Coverage</span>
                          <span className="font-bold text-foreground">{stats.progress}%</span>
                        </div>
                        <Progress value={stats.progress} className="h-1.5 bg-secondary/60 [&>div]:bg-primary" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-muted-foreground font-medium">Accuracy</span>
                          <span className="font-bold text-foreground">
                            {stats.attempted > 0 ? `${stats.accuracy}%` : "No attempts"}
                          </span>
                        </div>
                        <Progress value={stats.accuracy} className={`h-1.5 bg-secondary/60 ${stats.accuracy > 75 ? '[&>div]:bg-success' : stats.accuracy > 50 ? '[&>div]:bg-warning' : '[&>div]:bg-error'}`} />
                      </div>
                    </div>
                    <Link href={`/aptitude/practice?category=${encodeURIComponent(cat.name)}`}>
                      <Button variant="secondary" className="w-full mt-2 bg-secondary/50 hover:bg-primary hover:text-primary-foreground transition-colors group-hover:shadow-sm">
                        Practice Category
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
                )
              })
            ) : (
              <div className="col-span-2 text-center py-12 bg-card rounded-xl border border-border border-dashed">
                <Search className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-foreground">No categories found</h3>
                <p className="text-muted-foreground mt-1">Try adjusting your search query.</p>
                <Button variant="outline" className="mt-4" onClick={() => setSearchQuery("")}>Clear Search</Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Practice Modes) */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold tracking-tight">Practice Modes</h2>
          
          <Card className="border-border hover:border-primary/40 transition-colors group overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Clock className="h-5 w-5" />
                </div>
                <CardTitle className="text-base">Timed Assessment</CardTitle>
              </div>
              <CardDescription className="mt-2 text-xs">Simulate real placement test environment with a 30-minute timer and mixed topics.</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/aptitude/practice?mode=timed">
                <Button className="w-full gap-2">
                  Start Test <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-border hover:border-info/40 transition-colors group overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-info/10 text-info group-hover:bg-info group-hover:text-info-foreground transition-colors">
                  <ListOrdered className="h-5 w-5" />
                </div>
                <CardTitle className="text-base">Mixed Practice</CardTitle>
              </div>
              <CardDescription className="mt-2 text-xs">Practice 20 random questions across Quantitative, Logical, and Verbal topics at your own pace.</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/aptitude/practice?mode=mixed">
                <Button variant="secondary" className="w-full gap-2 group-hover:bg-info group-hover:text-info-foreground transition-colors">
                  Mixed Practice <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
          
          <div className="p-4 bg-secondary/30 rounded-xl border border-border/50">
            <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
              <Flame className="h-4 w-4 text-warning" /> Daily Goal
            </h4>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">Solve {dailyGoalTarget} questions</span>
              <span className="text-xs font-bold">{todayQuestionsAttempted}/{dailyGoalTarget}</span>
            </div>
            <Progress value={dailyGoalPercent} className="h-1.5 [&>div]:bg-warning" />
          </div>

        </div>

      </div>
    </div>
  )
}
