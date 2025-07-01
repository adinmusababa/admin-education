import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { studentService, StudentStats } from '@/services/studentService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Statistics = () => {
  const [statistics, setStatistics] = useState<StudentStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      setIsLoading(true);
      const data = await studentService.getStudentStats();
      setStatistics(data.usersScores);
    } catch (error) {
      console.error('Gagal mengambil statistik:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate chapter columns (C1 to C13)
  const chapters = Array.from({ length: 13 }, (_, i) => `C${i + 1}`);

  // Calculate average scores per chapter
  const chapterAverages = chapters.map(chapter => {
    const scores = statistics
      .map(student => student.chapterScores[chapter] || 0)
      .filter(score => score > 0);

    const average = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

    return {
      chapter,
      average: Math.round(average * 100) / 100,
      studentCount: scores.length
    };
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Statistik Mahasiswa</h1>
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Statistik Mahasiswa</h1>

      {/* Chapter Averages Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Rata-rata Nilai per Chapter</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chapterAverages}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="chapter" />
              <YAxis domain={[0, 100]} />
              <Tooltip
                formatter={(value: number, name: string) => [
                  `${value}%`,
                  name === 'average' ? 'Nilai Rata-rata' : name
                ]}
              />
              <Bar dataKey="average" fill="hsl(142 69% 58%)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Statistics Table */}
      <Card>
        <CardHeader>
          <CardTitle>Statistik Mahasiswa Individual</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 bg-background">ID</TableHead>
                  <TableHead className="sticky left-12 bg-background">Nama</TableHead>
                  <TableHead className="sticky left-48 bg-background">Kelas</TableHead>
                  {chapters.map(chapter => (
                    <TableHead key={chapter} className="text-center min-w-16">
                      {chapter}
                    </TableHead>
                  ))}
                  <TableHead className="text-center font-semibold">Rata-rata</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {statistics.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={chapters.length + 4} className="text-center py-8 text-muted-foreground">
                      Tidak ada data statistik tersedia
                    </TableCell>
                  </TableRow>
                ) : (
                  statistics.map((student) => {
                    const scores = chapters.map(chapter => student.chapterScores[chapter] || 0);
                    const validScores = scores.filter(score => score > 0);
                    const average = validScores.length > 0
                      ? Math.round((validScores.reduce((a, b) => a + b, 0) / validScores.length) * 100) / 100
                      : 0;

                    return (
                      <TableRow key={student.id}>
                        <TableCell className="sticky left-0 bg-background font-medium">
                          {student.id}
                        </TableCell>
                        <TableCell className="sticky left-12 bg-background font-medium">
                          {student.name}
                        </TableCell>
                        <TableCell className="sticky left-48 bg-background">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            {student.class}
                          </span>
                        </TableCell>
                        {chapters.map(chapter => {
                          const score = student.chapterScores[chapter];
                          return (
                            <TableCell key={chapter} className="text-center">
                              {score ? (
                                <span className={`font-medium ${score >= 80 ? 'text-green-600' :
                                  score >= 60 ? 'text-yellow-600' :
                                    'text-red-600'
                                  }`}>
                                  {score}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-center font-semibold">
                          {average > 0 ? (
                            <span className={`${average >= 80 ? 'text-green-600' :
                              average >= 60 ? 'text-yellow-600' :
                                'text-red-600'
                              }`}>
                              {average}%
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Rata-rata Tertinggi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {Math.max(...chapterAverages.map(c => c.average)).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Chapter dengan kinerja terbaik
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Rata-rata Terendah</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {Math.min(...chapterAverages.filter(c => c.average > 0).map(c => c.average)).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Membutuhkan peningkatan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Rata-rata Keseluruhan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {(chapterAverages.reduce((a, b) => a + b.average, 0) / chapterAverages.length).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Di seluruh chapter
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Statistics;