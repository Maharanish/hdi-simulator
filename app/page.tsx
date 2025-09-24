"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { TrendingUp, Users, GraduationCap, DollarSign } from "lucide-react"

// HDI calculation functions based on the Python code
function calculateLifeExpectancyIndex(le: number): number {
  return (le - 20) / (85 - 20)
}

function calculateEducationIndex(mys: number, eys: number): { ei: number; mysi: number; eysi: number } {
  const mysi = mys / 15
  const eysi = eys / 18
  const ei = (mysi + eysi) / 2
  return { ei, mysi, eysi }
}

function calculateIncomeIndex(gnipc: number): number {
  return (Math.log(gnipc) - Math.log(100)) / (Math.log(75000) - Math.log(100))
}

function calculateHDI(le: number, mys: number, eys: number, gnipc: number) {
  const lei = calculateLifeExpectancyIndex(le)
  const { ei, mysi, eysi } = calculateEducationIndex(mys, eys)
  const ii = calculateIncomeIndex(gnipc)
  const hdi = Math.pow(lei * ei * ii, 1 / 3)

  return { hdi, lei, ei, ii, mysi, eysi }
}

function getHDILevel(hdi: number): { level: string; color: string } {
  if (hdi >= 0.8) return { level: "Very High", color: "bg-green-500" }
  if (hdi >= 0.7) return { level: "High", color: "bg-blue-500" }
  if (hdi >= 0.55) return { level: "Medium", color: "bg-yellow-500" }
  return { level: "Low", color: "bg-red-500" }
}

export default function HDISimulator() {
  const [lifeExpectancy, setLifeExpectancy] = useState(72)
  const [meanYearsSchooling, setMeanYearsSchooling] = useState(8.5)
  const [expectedYearsSchooling, setExpectedYearsSchooling] = useState(13.2)
  const [gniPerCapita, setGniPerCapita] = useState(15000)

  const results = useMemo(() => {
    return calculateHDI(lifeExpectancy, meanYearsSchooling, expectedYearsSchooling, gniPerCapita)
  }, [lifeExpectancy, meanYearsSchooling, expectedYearsSchooling, gniPerCapita])

  const hdiLevel = getHDILevel(results.hdi)

  // Data for visualization
  const indexData = [
    { name: "Life Expectancy", value: results.lei, color: "#3b82f6" },
    { name: "Education", value: results.ei, color: "#10b981" },
    { name: "Income", value: results.ii, color: "#f59e0b" },
  ]

  const educationBreakdown = [
    { name: "Mean Years Schooling", value: results.mysi, color: "#8b5cf6" },
    { name: "Expected Years Schooling", value: results.eysi, color: "#06b6d4" },
  ]

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Human Development Index Simulator</h1>
          <p className="text-muted-foreground">
            Adjust the component values to see how they impact the overall HDI score
          </p>
        </div>

        {/* Main HDI Score */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl text-card-foreground">HDI Score</CardTitle>
                <CardDescription>Human Development Index</CardDescription>
              </div>
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-4">
              <div className="text-4xl font-bold text-card-foreground">{results.hdi.toFixed(4)}</div>
              <Badge className={`${hdiLevel.color} text-white`}>{hdiLevel.level} Development</Badge>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Input Controls */}
          <div className="space-y-6">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <Users className="h-5 w-5 text-primary" />
                  Life Expectancy at Birth
                </CardTitle>
                <CardDescription>Years (Range: 20-85)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="life-expectancy">Life Expectancy: {lifeExpectancy} years</Label>
                  <Slider
                    id="life-expectancy"
                    min={20}
                    max={85}
                    step={0.1}
                    value={[lifeExpectancy]}
                    onValueChange={(value) => setLifeExpectancy(value[0])}
                    className="w-full"
                  />
                </div>
                <Input
                  type="number"
                  min={20}
                  max={85}
                  step={0.1}
                  value={lifeExpectancy}
                  onChange={(e) => setLifeExpectancy(Number.parseFloat(e.target.value) || 0)}
                  className="bg-input border-border text-foreground"
                />
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  Education
                </CardTitle>
                <CardDescription>Years of schooling</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="mean-years">Mean Years of Schooling: {meanYearsSchooling} years</Label>
                  <Slider
                    id="mean-years"
                    min={0}
                    max={15}
                    step={0.1}
                    value={[meanYearsSchooling]}
                    onValueChange={(value) => setMeanYearsSchooling(value[0])}
                    className="w-full"
                  />
                  <Input
                    type="number"
                    min={0}
                    max={15}
                    step={0.1}
                    value={meanYearsSchooling}
                    onChange={(e) => setMeanYearsSchooling(Number.parseFloat(e.target.value) || 0)}
                    className="bg-input border-border text-foreground"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expected-years">Expected Years of Schooling: {expectedYearsSchooling} years</Label>
                  <Slider
                    id="expected-years"
                    min={0}
                    max={25}
                    step={0.1}
                    value={[expectedYearsSchooling]}
                    onValueChange={(value) => setExpectedYearsSchooling(value[0])}
                    className="w-full"
                  />
                  <Input
                    type="number"
                    min={0}
                    max={25}
                    step={0.1}
                    value={expectedYearsSchooling}
                    onChange={(e) => setExpectedYearsSchooling(Number.parseFloat(e.target.value) || 0)}
                    className="bg-input border-border text-foreground"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <DollarSign className="h-5 w-5 text-primary" />
                  Gross National Income per Capita
                </CardTitle>
                <CardDescription>USD PPP (Range: 100-75,000)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gni">GNI per Capita: ${gniPerCapita.toLocaleString("de-DE")}</Label>
                  <Slider
                    id="gni"
                    min={100}
                    max={75000}
                    step={100}
                    value={[gniPerCapita]}
                    onValueChange={(value) => setGniPerCapita(value[0])}
                    className="w-full"
                  />
                </div>
                <Input
                  type="number"
                  min={100}
                  max={75000}
                  step={100}
                  value={gniPerCapita}
                  onChange={(e) => setGniPerCapita(Number.parseFloat(e.target.value) || 0)}
                  className="bg-input border-border text-foreground"
                />
              </CardContent>
            </Card>
          </div>

          {/* Results and Visualizations */}
          <div className="space-y-6">
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">HDI Component Indices</CardTitle>
                <CardDescription>Breakdown of the three main components</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={indexData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                      <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                      <YAxis stroke="#6b7280" fontSize={12} domain={[0, 1]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #e5e5e5",
                          borderRadius: "6px",
                          color: "#1f2937",
                          boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                        }}
                        formatter={(value: number) => [value.toFixed(4), "Index"]}
                      />
                      <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Education Index Breakdown</CardTitle>
                <CardDescription>Mean vs Expected Years of Schooling</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={educationBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                      <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                      <YAxis stroke="#6b7280" fontSize={12} domain={[0, 1]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #e5e5e5",
                          borderRadius: "6px",
                          color: "#1f2937",
                          boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                        }}
                        formatter={(value: number) => [value.toFixed(4), "Index"]}
                      />
                      <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Detailed Results</CardTitle>
                <CardDescription>Complete breakdown of all calculations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="text-sm font-medium text-muted-foreground">Life Expectancy Index</span>
                    <span className="text-sm font-mono text-foreground">{results.lei.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="text-sm font-medium text-muted-foreground">Education Index</span>
                    <span className="text-sm font-mono text-foreground">{results.ei.toFixed(4)}</span>
                  </div>
                  <div className="ml-4 space-y-2">
                    <div className="flex justify-between items-center p-2 bg-accent rounded">
                      <span className="text-xs text-accent-foreground">Mean Years Schooling Index</span>
                      <span className="text-xs font-mono text-accent-foreground">{results.mysi.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-accent rounded">
                      <span className="text-xs text-accent-foreground">Expected Years Schooling Index</span>
                      <span className="text-xs font-mono text-accent-foreground">{results.eysi.toFixed(4)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="text-sm font-medium text-muted-foreground">Income Index</span>
                    <span className="text-sm font-mono text-foreground">{results.ii.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-primary/10 rounded-lg border border-primary/20">
                    <span className="text-sm font-semibold text-primary">Human Development Index</span>
                    <span className="text-sm font-mono font-bold text-primary">{results.hdi.toFixed(4)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
