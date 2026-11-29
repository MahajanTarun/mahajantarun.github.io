import {
  CalendarOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  GithubOutlined,
  GlobalOutlined,
  LinkedinOutlined,
  MailOutlined,
  PhoneOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Progress, Space, Tag, Timeline } from "antd";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { RichCard } from "@/engine/pybotEngine";
import { safeHref } from "@/lib/utils";

interface RichBotCardsProps {
  cards: RichCard[];
  onQuickAsk: (prompt: string) => void;
}

export function RichBotCards({ cards, onQuickAsk }: RichBotCardsProps) {
  return (
    <div className="flex flex-col gap-3 mt-3">
      {cards.map((card, idx) => {
        if (card.type === "projects") {
          return (
            <div key={idx} className="grid grid-cols-1 gap-2.5">
              {card.items.map((proj) => (
                <Card key={proj.id} className="border-border/70 bg-background/70 shadow-none">
                  <CardHeader className="pb-2 pt-3 px-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-sm font-semibold flex items-center gap-2">
                          {proj.name}
                          <Badge variant="secondary" className="text-[11px] font-normal">
                            {proj.year}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="text-xs mt-0.5">
                          {proj.category}
                        </CardDescription>
                      </div>
                      {safeHref(proj.repoUrl) ? (
                        <Button variant="outline" size="sm" asChild className="h-7 px-2.5 text-xs">
                          <a href={safeHref(proj.repoUrl)} target="_blank" rel="noreferrer">
                            <GithubOutlined className="mr-1" />
                            Repo
                            <ExternalLink className="ml-1 size-3" />
                          </a>
                        </Button>
                      ) : safeHref(proj.demoUrl) ? (
                        <Button variant="outline" size="sm" asChild className="h-7 px-2.5 text-xs">
                          <a href={safeHref(proj.demoUrl)} target="_blank" rel="noreferrer">
                            <GlobalOutlined className="mr-1" />
                            Website
                            <ExternalLink className="ml-1 size-3" />
                          </a>
                        </Button>
                      ) : null}
                    </div>
                  </CardHeader>
                  <CardContent className="px-4 pb-3 pt-0 flex flex-col gap-2">
                    <p className="text-xs text-muted-foreground leading-relaxed">{proj.summary}</p>
                    <div className="flex flex-wrap gap-1">
                      {proj.tech.map((t) => (
                        <Tag key={t} className="m-0 text-[11px] rounded-md">
                          {t}
                        </Tag>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          );
        }

        if (card.type === "experience") {
          return (
            <Card key={idx} className="border-border/70 bg-background/70 shadow-none">
              <CardContent className="pt-4 pb-2 px-4">
                <Timeline
                  items={card.items.map((exp) => ({
                    color: "blue",
                    children: (
                      <div className="flex flex-col gap-1 pb-2">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-semibold text-sm text-foreground">
                            {exp.role} · {exp.company}
                          </span>
                          <Badge variant="outline" className="text-[11px]">
                            <CalendarOutlined className="mr-1" />
                            {exp.period}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <EnvironmentOutlined /> {exp.location}
                        </span>
                        <ul className="list-disc pl-4 mt-1 flex flex-col gap-0.5 text-xs text-muted-foreground">
                          {exp.highlights.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {exp.tech.map((t) => (
                            <Tag key={t} color="geekblue" className="m-0 text-[11px]">
                              {t}
                            </Tag>
                          ))}
                        </div>
                      </div>
                    ),
                  }))}
                />
              </CardContent>
            </Card>
          );
        }

        if (card.type === "skills") {
          return (
            <div key={idx} className="grid grid-cols-1 gap-2.5">
              {card.items.map((group) => (
                <Card key={group.id} className="border-border/70 bg-background/70 shadow-none">
                  <CardHeader className="pb-2 pt-3 px-4">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-xs font-semibold">{group.category}</CardTitle>
                      {typeof group.proficiency === "number" && (
                        <div className="w-24">
                          <Progress percent={group.proficiency} size="small" showInfo={false} />
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="px-4 pb-3 pt-0 flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <Tag
                        key={skill}
                        className="m-0 cursor-pointer text-xs hover:opacity-80"
                        onClick={() => onQuickAsk(`What projects use ${skill}?`)}
                      >
                        {skill}
                      </Tag>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          );
        }

        if (card.type === "education") {
          return (
            <Card key={idx} className="border-border/70 bg-background/70 shadow-none">
              <CardContent className="p-4 flex flex-col gap-2">
                {card.items.map((ed) => (
                  <div key={ed.id} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{ed.degree}</span>
                      <Badge variant="secondary">{ed.period}</Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {ed.institution} · {ed.location}
                    </span>
                    {ed.score && <Tag color="green" className="w-fit mt-1">{ed.score}</Tag>}
                    {ed.notes.map((n, i) => (
                      <p key={i} className="text-xs text-muted-foreground mt-1">
                        {n}
                      </p>
                    ))}
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        }

        if (card.type === "certifications") {
          return (
            <Card key={idx} className="border-border/70 bg-background/70 shadow-none">
              <CardContent className="p-4 flex flex-col gap-2.5">
                {card.items.map((c) => (
                  <div key={c.id} className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <TrophyOutlined className="mt-0.5 text-amber-500" />
                      <div>
                        <div className="text-xs font-semibold">{c.title}</div>
                        <div className="text-xs text-muted-foreground">{c.issuer}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[11px] shrink-0">
                      {c.period}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        }

        if (card.type === "contact") {
          return (
            <Card key={idx} className="border-border/70 bg-background/70 shadow-none">
              <CardContent className="p-4 flex flex-col gap-2">
                <Space wrap size="small">
                  <Button variant="outline" size="sm" asChild>
                    <a href={`mailto:${card.email}`}>
                      <MailOutlined className="mr-1.5" />
                      {card.email}
                    </a>
                  </Button>
                  {card.phone && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={`tel:${card.phone.replace(/\s+/g, "")}`}>
                        <PhoneOutlined className="mr-1.5" />
                        {card.phone}
                      </a>
                    </Button>
                  )}
                  {card.linkedin && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={card.linkedin} target="_blank" rel="noreferrer">
                        <LinkedinOutlined className="mr-1.5" />
                        LinkedIn
                      </a>
                    </Button>
                  )}
                  <Button variant="outline" size="sm" asChild>
                    <a href={card.github} target="_blank" rel="noreferrer">
                      <GithubOutlined className="mr-1.5" />
                      GitHub
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a href={card.website} target="_blank" rel="noreferrer">
                      <GlobalOutlined className="mr-1.5" />
                      Website
                    </a>
                  </Button>
                  <Button variant="default" size="sm" asChild>
                    <a href={card.resumeUrl} target="_blank" rel="noreferrer">
                      <DownloadOutlined className="mr-1.5" />
                      Resume PDF
                    </a>
                  </Button>
                </Space>
              </CardContent>
            </Card>
          );
        }

        return null;
      })}
    </div>
  );
}
